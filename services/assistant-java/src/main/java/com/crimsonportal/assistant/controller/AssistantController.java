package com.crimsonportal.assistant.controller;

import com.crimsonportal.assistant.dto.ChatRequest;
import com.crimsonportal.assistant.dto.ChatResponse;
import com.crimsonportal.assistant.service.InstitutionalAssistantService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/assistant")
@CrossOrigin(origins = "*")
public class AssistantController {

    private final InstitutionalAssistantService assistantService;

    public AssistantController(InstitutionalAssistantService assistantService) {
        this.assistantService = assistantService;
    }

    @PostMapping("/chat")
    public ResponseEntity<ChatResponse> chat(@RequestBody ChatRequest request) {
        if (request.getMessage() == null || request.getMessage().isBlank()) {
            return ResponseEntity.badRequest().body(new ChatResponse("Message cannot be empty.", "System", false));
        }
        return ResponseEntity.ok(assistantService.answerQuery(request));
    }
}
