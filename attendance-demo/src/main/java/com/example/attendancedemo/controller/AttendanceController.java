package com.example.attendancedemo.controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
public class AttendanceController {
    @MessageMapping("/mark")
    @SendTo("/topic/status")

    public AttendanceStatus mark(AttendanceStatus msg) {
        msg.setStatus("present");
        return msg;
    }
}
