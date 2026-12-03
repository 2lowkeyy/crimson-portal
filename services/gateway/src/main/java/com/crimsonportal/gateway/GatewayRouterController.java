package com.crimsonportal.gateway;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import java.net.URI;
import java.util.Collections;
import java.util.Enumeration;

@RestController
@CrossOrigin(
        originPatterns = {
                "https://academy.icda.edu.do",
                "https://*.icda.edu.do",
                "http://localhost:*",
                "http://127.0.0.1:*",
                "*"
        },
        allowedHeaders = "*",
        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS}
)
public class GatewayRouterController {

    private final RestTemplate restTemplate;

    @Value("${services.campus-url:http://localhost:8081}")
    private String campusServiceUrl;

    @Value("${services.academic-url:http://localhost:8082}")
    private String academicServiceUrl;

    @Value("${services.assistant-url:http://localhost:8083}")
    private String assistantServiceUrl;

    public GatewayRouterController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @RequestMapping(value = "/api/**", method = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE})
    public ResponseEntity<?> forwardRequest(
            @RequestBody(required = false) byte[] body,
            HttpMethod method,
            HttpServletRequest request
    ) {
        String path = request.getRequestURI();
        String queryString = request.getQueryString();
        String targetBaseUrl;

        if (path.startsWith("/api/campus")) {
            targetBaseUrl = campusServiceUrl;
        } else if (path.startsWith("/api/academic") || path.startsWith("/api/probus")) {
            targetBaseUrl = academicServiceUrl;
        } else if (path.startsWith("/api/assistant")) {
            targetBaseUrl = assistantServiceUrl;
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Unknown route in Crimson Gateway.");
        }

        String targetUrl = targetBaseUrl + path + (queryString != null ? "?" + queryString : "");

        HttpHeaders headers = new HttpHeaders();
        Enumeration<String> headerNames = request.getHeaderNames();
        while (headerNames.hasMoreElements()) {
            String headerName = headerNames.nextElement();
            if (!headerName.equalsIgnoreCase("host") && !headerName.equalsIgnoreCase("content-length")) {
                headers.addAll(headerName, Collections.list(request.getHeaders(headerName)));
            }
        }

        HttpEntity<byte[]> entity = new HttpEntity<>(body, headers);

        try {
            return restTemplate.exchange(URI.create(targetUrl), method, entity, byte[].class);
        } catch (HttpStatusCodeException ex) {
            return ResponseEntity.status(ex.getStatusCode())
                    .headers(ex.getResponseHeaders())
                    .body(ex.getResponseBodyAsByteArray());
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(("Gateway upstream error: " + ex.getMessage()).getBytes());
        }
    }
}
