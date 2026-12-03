package com.crimsonportal.assistant.dto;

import com.fasterxml.jackson.annotation.JsonAlias;

public class ChatRequest {
    @JsonAlias({"matricula", "studentNumber"})
    private String studentNumber;

    @JsonAlias({"mensaje", "message"})
    private String message;

    public ChatRequest() {}

    public ChatRequest(String studentNumber, String message) {
        this.studentNumber = studentNumber;
        this.message = message;
    }

    public String getStudentNumber() { return studentNumber; }
    public void setStudentNumber(String studentNumber) { this.studentNumber = studentNumber; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
