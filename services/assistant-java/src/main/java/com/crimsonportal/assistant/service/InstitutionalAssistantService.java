package com.crimsonportal.assistant.service;

import com.crimsonportal.assistant.dto.ChatRequest;
import com.crimsonportal.assistant.dto.ChatResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class InstitutionalAssistantService {

    private final GeminiClientService geminiClient;
    private final JdbcTemplate jdbcTemplate;

    public InstitutionalAssistantService(GeminiClientService geminiClient, JdbcTemplate jdbcTemplate) {
        this.geminiClient = geminiClient;
        this.jdbcTemplate = jdbcTemplate;
    }

    public ChatResponse answerQuery(ChatRequest request) {
        String studentNumber = request.getStudentNumber() != null ? request.getStudentNumber().trim() : "";
        String message = request.getMessage() != null ? request.getMessage().trim() : "";

        StringBuilder announcementsText = new StringBuilder();
        try {
            List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                    "SELECT title, content, category FROM announcements WHERE valid_until IS NULL OR valid_until >= CURRENT_DATE"
            );
            for (Map<String, Object> row : rows) {
                announcementsText.append(String.format("- [%s] %s: %s\n", row.get("category"), row.get("title"), row.get("content")));
            }
        } catch (Exception ignored) {}

        StringBuilder faqText = new StringBuilder();
        try {
            List<Map<String, Object>> faqs = jdbcTemplate.queryForList(
                    "SELECT topic, question, answer FROM faq_entries WHERE active = TRUE"
            );
            for (Map<String, Object> faq : faqs) {
                faqText.append(String.format("Q: %s\nA: %s\n\n", faq.get("question"), faq.get("answer")));
            }
        } catch (Exception ignored) {}

        StringBuilder gradesText = new StringBuilder();
        boolean hasStudentContext = false;

        if (!studentNumber.isBlank()) {
            try {
                List<Map<String, Object>> grades = jdbcTemplate.queryForList(
                        "SELECT * FROM sp_grades_by_student(?)", studentNumber
                );
                if (!grades.isEmpty()) {
                    hasStudentContext = true;
                    String studentName = (String) grades.get(0).get("student_name");
                    gradesText.append(String.format("Student: %s (ID: %s)\nActive Grades:\n", studentName, studentNumber));
                    for (Map<String, Object> g : grades) {
                        gradesText.append(String.format("- %s (%s): M1=%s, M2=%s, Final=%s | Total=%s | Status=%s\n",
                                g.get("course_name"), g.get("course_code"),
                                g.get("midterm_1"), g.get("midterm_2"), g.get("final_exam"),
                                g.get("final_score"), g.get("status")));
                    }
                }
            } catch (Exception ignored) {}
        }

        String prompt = """
                You are Crimson Assistant, the official institutional academic advisor.
                Only answer questions regarding academic processes, schedules, classrooms, grades, balances, and announcements.

                OFFICIAL FAQ:
                %s

                ACTIVE ANNOUNCEMENTS:
                %s

                STUDENT CONTEXT:
                %s

                STUDENT QUESTION:
                "%s"
                """.formatted(
                faqText,
                announcementsText,
                hasStudentContext ? gradesText.toString() : "No enrolled courses recorded for this student ID.",
                message
        );

        String geminiReply = geminiClient.generateReply(prompt);
        if (geminiReply != null && !geminiReply.isBlank()) {
            return new ChatResponse(geminiReply, "Google Gemini API (" + geminiClient.getModel() + ")", hasStudentContext);
        }

        String fallbackReply = buildLocalFallback(message, hasStudentContext, gradesText.toString(), announcementsText.toString());
        return new ChatResponse(fallbackReply, "Institutional Knowledge Engine", hasStudentContext);
    }

    private String buildLocalFallback(String message, boolean hasGrades, String gradesText, String announcementsText) {
        String lower = message.toLowerCase();

        if (lower.contains("grade") || lower.contains("nota") || lower.contains("calificacion") || lower.contains("calificación")) {
            return hasGrades
                    ? "Here is your recorded grade breakdown:\n\n" + gradesText
                    : "Please sign in or provide a valid student ID (e.g. 2023-0145) to review your grades.";
        }

        if (lower.contains("withdraw") || lower.contains("retiro") || lower.contains("retirar")) {
            return "**Course Withdrawal Policy:**\nWithdrawals are available through the student portal during the first 8 weeks of the term.";
        }

        if (lower.contains("announce") || lower.contains("anuncio") || lower.contains("aviso")) {
            return "**Active Campus Announcements:**\n\n" + announcementsText;
        }

        return "I can assist you with your enrolled courses, grades, withdrawal deadlines, graduation requirements, classroom locations, and campus announcements.";
    }
}
