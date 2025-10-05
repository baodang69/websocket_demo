"use client";

import React, { useEffect, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

export default function Attendance() {
  const [status, setStatus] = useState("Chưa điểm danh");
  const [client, setClient] = useState<Client | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);

  useEffect(() => {
    const stompClient = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      reconnectDelay: 5000,
      onConnect: () => {
        setIsConnecting(false);
        stompClient.subscribe("/topic/status", (message) => {
          const body = JSON.parse(message.body);
          setStatus(body.status);
        });
      },
      onStompError: (frame) => {
        console.error("Lỗi kết nối STOMP:", frame);
        setIsConnecting(false);
      },
      onWebSocketError: (event) => {
        console.error("Lỗi WebSocket:", event);
        setIsConnecting(false);
      },
    });

    stompClient.activate();
    setClient(stompClient);

    return () => {
      stompClient.deactivate();
    };
  }, []);

  const markAttendance = () => {
    if (client && client.connected) {
      client.publish({
        destination: "/app/mark",
        body: JSON.stringify({ faceId: "user123", status: "Chưa điểm danh" }),
      });
    } else {
      alert("Chưa kết nối WebSocket. Vui lòng thử lại sau.");
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-xl shadow-md space-y-4 text-center">
      <h2 className="text-2xl font-bold text-gray-900">Realtime Attendance</h2>
      <p className="text-lg text-gray-700">
        Trạng thái điểm danh:
        <span
          className={`ml-2 font-semibold ${
            status === "present" ? "text-green-600" : "text-red-600"
          }`}
        >
          {status === "present" ? "Đã điểm danh" : status}
        </span>
      </p>

      <button
        onClick={markAttendance}
        disabled={isConnecting}
        className={`px-4 py-2 rounded-md font-semibold text-white transition-colors ${
          isConnecting
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        {isConnecting ? "Đang kết nối..." : "Điểm danh"}
      </button>
    </div>
  );
}
