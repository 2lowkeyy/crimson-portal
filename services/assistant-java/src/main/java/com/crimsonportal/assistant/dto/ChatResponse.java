package com.crimsonportal.assistant.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;

public class ChatResponse {
    @JsonProperty("respuesta")
    private String reply;

    private String provider;
    private Boolean hasStudentContext;
    private LocalDateTime timestamp;

    public ChatResponse() {
        this.timestamp = LocalDateTime.now();
    }

    public ChatResponse(String reply, String provider, Boolean hasStudentContext) {
        this.reply = reply;
        this.provider = provider;
        this.hasStudentContext = hasStudentContext;
        this.timestamp = LocalDateTime.now();
    }

    public String getReply() { return reply; }
    public void setReply(String reply) { this.reply = reply; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public Boolean getHasStudentContext() { return hasStudentContext; }
    public void setHasStudentContext(Boolean hasStudentContext) { this.hasStudentContext = hasStudentContext; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
