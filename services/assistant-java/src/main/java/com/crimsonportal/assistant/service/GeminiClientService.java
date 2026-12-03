package com.crimsonportal.assistant.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
public class GeminiClientService {

    private static final Logger log = LoggerFactory.getLogger(GeminiClientService.class);

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.model:gemini-3.5-flash-lite}")
    private String model;

    @Value("${gemini.api.url:https://generativelanguage.googleapis.com/v1/interactions}")
    private String apiUrl;

    public GeminiClientService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
        this.objectMapper = new ObjectMapper();
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    public String getModel() {
        return model;
    }

    public String generateReply(String fullPrompt) {
        if (!isConfigured()) {
            log.warn("GEMINI_API_KEY is not set; falling back to local institutional knowledge engine.");
            return null;
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("x-goog-api-key", apiKey);

            Map<String, Object> generationConfig = new HashMap<>();
            generationConfig.put("temperature", 0.15);
            generationConfig.put("max_output_tokens", 800);
            generationConfig.put("thinking_level", "minimal");

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", model);
            requestBody.put("input", fullPrompt);
            requestBody.put("generation_config", generationConfig);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<String> response = restTemplate.exchange(apiUrl, HttpMethod.POST, entity, String.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                JsonNode root = objectMapper.readTree(response.getBody());
                JsonNode directText = root.path("output_text");
                if (!directText.isMissingNode() && !directText.asText().isBlank()) {
                    return directText.asText();
                }
                JsonNode outputs = root.path("outputs");
                if (outputs.isArray() && !outputs.isEmpty()) {
                    for (int i = outputs.size() - 1; i >= 0; i--) {
                        JsonNode textNode = outputs.get(i).path("text");
                        if (!textNode.isMissingNode() && !textNode.asText().isBlank()) {
                            return textNode.asText();
                        }
                    }
                }
            }
        } catch (Exception ex) {
            log.error("Gemini API call failed: {}", ex.getMessage());
        }

        return null;
    }
}
