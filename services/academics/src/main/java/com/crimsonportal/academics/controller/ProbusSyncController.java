package com.crimsonportal.academics.controller;

import com.crimsonportal.academics.repository.StudentRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;

@RestController
@RequestMapping("/api/probus")
@CrossOrigin(
        originPatterns = {
                "https://academy.icda.edu.do",
                "https://academydb.icda.edu.do",
                "https://*.icda.edu.do",
                "http://localhost:*",
                "http://127.0.0.1:*"
        },
        allowedHeaders = "*",
        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.OPTIONS}
)
public class ProbusSyncController {

    private static final Logger log = LoggerFactory.getLogger(ProbusSyncController.class);

    private static final Map<Integer, String> PROBUS_DAY_MAP = Map.of(
            1, "SU",
            2, "M",
            3, "T",
            4, "W",
            5, "TH",
            6, "F",
            7, "S"
    );

    private final StudentRepository repository;
    private final ObjectMapper objectMapper;

    private final AtomicReference<Map<String, Object>> lastSyncedData = new AtomicReference<>();
    private final AtomicLong lastSyncVersion = new AtomicLong(0L);

    public ProbusSyncController(StudentRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/sync")
    public ResponseEntity<Map<String, Object>> syncProbusPayload(@RequestBody JsonNode payload) {
        JsonNode profileNode = payload.has("perfil") ? payload.get("perfil") : payload;
        if (profileNode.has("data") && profileNode.get("data").isObject()) {
            profileNode = profileNode.get("data");
        }

        JsonNode programNode = profileNode.has("carrera") && profileNode.get("carrera").isObject()
                ? profileNode.get("carrera")
                : (payload.has("carrera") && payload.get("carrera").isObject() ? payload.get("carrera") : null);

        String studentNumber = firstNonBlank(
                extractText(profileNode, "matricula", "usuaNombre", "username", "codigoEstudiante", "codigo", "carnet"),
                extractText(payload, "matricula", "usuaNombre", "username")
        );
        if (studentNumber == null) {
            return ResponseEntity.badRequest().body(Map.of(
                    "synced", false,
                    "error", "Missing valid student number in Probus payload."
            ));
        }

        String firstNames = extractText(profileNode, "nombres", "firstName", "nombre");
        String lastNames = extractText(profileNode, "apellidos", "lastName", "apellido");
        String fullName = extractText(profileNode, "nombreCompleto", "estudianteNombres", "fullName", "name");

        if ((firstNames == null || firstNames.isBlank()) && fullName != null) {
            String[] parts = fullName.trim().split("\\s+");
            if (parts.length >= 4) {
                firstNames = parts[0] + " " + parts[1];
                lastNames = String.join(" ", Arrays.copyOfRange(parts, 2, parts.length));
            } else if (parts.length >= 2) {
                firstNames = parts[0];
                lastNames = String.join(" ", Arrays.copyOfRange(parts, 1, parts.length));
            } else {
                firstNames = fullName.trim();
                lastNames = "";
            }
        }
        if (firstNames == null || firstNames.isBlank()) firstNames = studentNumber;
        if (lastNames == null) lastNames = "";

        String initials = buildInitials(firstNames, lastNames);

        String email = firstNonBlank(
                extractText(profileNode, "email", "correo", "correoInstitucional", "correoElectronico", "mail"),
                studentNumber.toLowerCase() + "@unicda.edu.do"
        );
        String phone = firstNonBlank(
                extractText(profileNode, "telefono", "celular", "telefonoMovil", "phone"),
                ""
        );
        String program = firstNonBlank(
                extractText(profileNode, "carrera", "nombreCarrera", "carrera_Descripcion", "programa"),
                extractText(programNode, "carrDescripcion", "carrera_Descripcion", "nombre", "descripcion"),
                "Academic Program"
        );
        String campusText = firstNonBlank(
                extractText(profileNode, "recintoNombre", "recinto", "sedeDescripcion", "nombreRecinto", "sede", "campus"),
                extractText(programNode, "sedeDescripcion", "recinto"),
                "Distrito Nacional"
        );
        int campusId = campusText.toLowerCase().contains("santiago") ? 2 : 1;

        int approvedCredits = parseIntSafe(firstNonBlank(
                extractText(profileNode, "creditosAprobados", "totalCredEjec"),
                extractText(programNode, "totalCredEjec")
        ), 0);
        int totalCredits = parseIntSafe(firstNonBlank(
                extractText(profileNode, "creditosTotales", "totalCreditos"),
                extractText(programNode, "totalCreditos")
        ), 128);
        int progressPct = parseIntSafe(extractText(profileNode, "porcentajeProgreso"),
                totalCredits > 0 ? Math.round((approvedCredits * 100f) / totalCredits) : 0);

        double gpa = parseDoubleSafe(firstNonBlank(
                extractText(profileNode, "indiceAcademico", "indiceAcumulado"),
                profileNode.has("indiceAcademico") && profileNode.get("indiceAcademico").isObject()
                        ? extractText(profileNode.get("indiceAcademico"), "esInIndice_Acumulado")
                        : null
        ), 0.0);

        String currency = firstNonBlank(
                extractText(profileNode, "monedaEstudiante", "moPaCodigo", "moneda"),
                extractText(programNode, "moPaCodigo"),
                "DOP"
        );
        double pendingBalance = parseDoubleSafe(extractText(profileNode, "saldoPendiente", "balanceEstudiante"), 0.0);
        double overdueBalance = parseDoubleSafe(extractText(profileNode, "saldoVencido", "balanceEstudianteVencido"), 0.0);
        String activeTerm = firstNonBlank(
                extractText(profileNode, "periodo", "periodoActivo", "periodo_Alias"),
                "Active Term"
        );

        Integer externalStudentId = parseNullableInt(extractText(profileNode, "idEstudiante", "codigo_Estudiante", "estudianteId"));
        Integer externalTermId = parseNullableInt(extractText(profileNode, "idPeriodo", "periodo_Codigo"));
        Integer externalProgramId = parseNullableInt(extractText(profileNode, "idCarrera", "codigo_Carrera"));

        JsonNode coursesNode = resolveCoursesArray(payload);
        JsonNode gradesNode = payload.has("notasPeriodoActivo") ? payload.get("notasPeriodoActivo") : null;
        List<Map<String, Object>> normalizedCourses = normalizeCourses(coursesNode, gradesNode, activeTerm);

        String coursesJsonString = "[]";
        try {
            coursesJsonString = objectMapper.writeValueAsString(normalizedCourses);
        } catch (Exception ignored) {
        }

        Integer dbStudentId = null;
        boolean storedProcedureExecuted = false;
        String spStatusMessage;
        try {
            dbStudentId = repository.syncProbusRecord(
                    studentNumber,
                    firstNames,
                    lastNames,
                    email,
                    phone,
                    program,
                    campusId,
                    coursesJsonString
            );
            storedProcedureExecuted = true;
            spStatusMessage = "Executed sp_probus_sync (id=" + dbStudentId + ", student=" + studentNumber + ")";
            log.info("[ProbusSync] {}", spStatusMessage);
        } catch (Exception ex) {
            spStatusMessage = "In-memory sync active (SQL unavailable: " + ex.getMessage() + ")";
            log.warn("[ProbusSync] {}", spStatusMessage);
        }

        long version = System.currentTimeMillis();
        lastSyncVersion.set(version);

        // Keep Probus session contract keys expected by the React client
        Map<String, Object> normalizedProfile = new LinkedHashMap<>();
        normalizedProfile.put("id", dbStudentId != null ? dbStudentId : (externalStudentId != null ? externalStudentId : 0));
        normalizedProfile.put("idEstudiante", externalStudentId);
        normalizedProfile.put("idPeriodo", externalTermId);
        normalizedProfile.put("idCarrera", externalProgramId);
        normalizedProfile.put("role", "student");
        normalizedProfile.put("matricula", studentNumber);
        normalizedProfile.put("nombres", firstNames);
        normalizedProfile.put("apellidos", lastNames);
        normalizedProfile.put("initials", initials);
        normalizedProfile.put("email", email);
        normalizedProfile.put("telefono", phone);
        normalizedProfile.put("carrera", program);
        normalizedProfile.put("estatusEstudiante", firstNonBlank(
                extractText(profileNode, "estatusEstudiante"),
                extractText(programNode, "esEsDescripcion"),
                "ACTIVE"
        ));
        normalizedProfile.put("recintoId", campusId);
        normalizedProfile.put("recintoNombre", campusText);
        normalizedProfile.put("creditosAprobados", approvedCredits);
        normalizedProfile.put("creditosTotales", totalCredits);
        normalizedProfile.put("porcentajeProgreso", progressPct);
        normalizedProfile.put("indiceAcademico", gpa);
        normalizedProfile.put("indiceAcumulado", gpa);
        normalizedProfile.put("monedaEstudiante", currency);
        normalizedProfile.put("saldoPendiente", pendingBalance);
        normalizedProfile.put("saldoVencido", overdueBalance);
        normalizedProfile.put("periodo", activeTerm);
        normalizedProfile.put("syncedFromProbus", true);
        normalizedProfile.put("syncedAt", Instant.now().toString());

        Map<String, Object> syncSnapshot = new LinkedHashMap<>();
        syncSnapshot.put("synced", true);
        syncSnapshot.put("syncVersion", version);
        syncSnapshot.put("storedProcedure", "sp_probus_sync");
        syncSnapshot.put("storedProcedureExecuted", storedProcedureExecuted);
        syncSnapshot.put("statusMessage", spStatusMessage);
        syncSnapshot.put("perfil", normalizedProfile);
        syncSnapshot.put("materias", normalizedCourses);

        lastSyncedData.set(syncSnapshot);
        return ResponseEntity.ok(syncSnapshot);
    }

    @GetMapping("/sync/latest")
    public ResponseEntity<Map<String, Object>> getLatestSyncedData() {
        Map<String, Object> snapshot = lastSyncedData.get();
        if (snapshot != null) {
            return ResponseEntity.ok(snapshot);
        }

        Map<String, Object> empty = new LinkedHashMap<>();
        empty.put("synced", false);
        empty.put("syncVersion", lastSyncVersion.get());
        return ResponseEntity.ok(empty);
    }

    private JsonNode resolveCoursesArray(JsonNode payload) {
        String[] arrayKeys = {"materias", "horario", "miHorario", "notasPeriodoActivo", "materiasSeleccionadas", "cursos", "asignaturas", "data"};
        for (String key : arrayKeys) {
            if (payload.has(key)) {
                JsonNode n = payload.get(key);
                if (n.isArray() && !n.isEmpty()) return n;
                if (n.isObject() && n.has("data") && n.get("data").isArray() && !n.get("data").isEmpty()) {
                    return n.get("data");
                }
            }
        }
        return objectMapper.createArrayNode();
    }

    private List<Map<String, Object>> normalizeCourses(JsonNode coursesNode, JsonNode gradesNode, String activeTerm) {
        Map<String, JsonNode> gradesByCode = new HashMap<>();
        if (gradesNode != null && gradesNode.isArray()) {
            for (JsonNode n : gradesNode) {
                String code = extractText(n, "asigCodigo", "codigo", "clave", "code");
                if (code != null) {
                    gradesByCode.put(code.toUpperCase(), n);
                }
            }
        }

        List<Map<String, Object>> result = new ArrayList<>();
        if (coursesNode != null && coursesNode.isArray()) {
            ArrayNode arr = (ArrayNode) coursesNode;
            int idx = 1;
            for (JsonNode item : arr) {
                String code = firstNonBlank(
                        extractText(item, "codigo", "asigCodigo", "clave", "codigoMateria", "code"),
                        "CRS-" + idx
                );
                JsonNode gradeOverride = gradesByCode.get(code.toUpperCase());

                String title = firstNonBlank(
                        extractText(item, "nombre", "asignatura", "asigDescripcion", "materia", "descripcion", "title"),
                        extractText(gradeOverride, "asigDescripcion", "asignatura"),
                        code
                );
                String section = firstNonBlank(
                        extractText(item, "seccion", "seccionId", "sec", "grupo"),
                        extractText(gradeOverride, "seccionId"),
                        "01"
                );
                String modality = firstNonBlank(extractText(item, "modalidad", "modulo"), "REGULAR");
                String dates = firstNonBlank(
                        extractText(item, "fechas"),
                        (extractText(item, "fechaInicio") != null && extractText(item, "fechaFinal") != null)
                                ? extractText(item, "fechaInicio") + " - " + extractText(item, "fechaFinal")
                                : ""
                );

                List<String> days = new ArrayList<>();
                Set<String> roomSet = new LinkedHashSet<>();
                Set<String> slotSet = new LinkedHashSet<>();
                String instructor = extractText(item, "profesor", "profesorNombre", "docente", "instructor");

                if (item.has("horario") && item.get("horario").isArray()) {
                    for (JsonNode slot : item.get("horario")) {
                        Integer dayId = parseNullableInt(extractText(slot, "id_dia"));
                        if (dayId != null && PROBUS_DAY_MAP.containsKey(dayId)) {
                            String d = PROBUS_DAY_MAP.get(dayId);
                            if (!days.contains(d)) days.add(d);
                        }
                        String room = extractText(slot, "aula");
                        if (room != null) roomSet.add(room);
                        String start = extractText(slot, "desde");
                        String end = extractText(slot, "hasta");
                        if (start != null && end != null) slotSet.add(start + " - " + end);
                        if (instructor == null) instructor = extractText(slot, "profesorNombre", "profesor");
                    }
                }

                if (days.isEmpty()) {
                    days = parseDays(item, extractText(item, "dias", "dia", "diaSemana", "days"));
                }
                String classroom = !roomSet.isEmpty()
                        ? String.join(" / ", roomSet)
                        : firstNonBlank(extractText(item, "aula", "codigoAula", "salon", "facility"), "TBA");
                String schedule = !slotSet.isEmpty()
                        ? String.join(" / ", slotSet)
                        : firstNonBlank(extractText(item, "horario", "hora", "time"), "TBA");
                if (instructor == null) instructor = "Assigned Instructor";

                int credits = parseIntSafe(firstNonBlank(
                        extractText(item, "creditos", "cr", "uv", "credits"),
                        extractText(gradeOverride, "cr")
                ), 3);

                JsonNode gradeSrc = gradeOverride != null ? gradeOverride : item;
                double p1 = 0.0, p2 = 0.0, pa = 0.0, as = 0.0;
                if (gradeSrc.has("calificacion") && gradeSrc.get("calificacion").isArray()) {
                    JsonNode calArr = gradeSrc.get("calificacion");
                    if (calArr.size() > 0) p1 = parseDoubleSafe(extractText(calArr.get(0), "caDeNota"), 0.0);
                    if (calArr.size() > 1) p2 = parseDoubleSafe(extractText(calArr.get(1), "caDeNota"), 0.0);
                    if (calArr.size() > 2) pa = parseDoubleSafe(extractText(calArr.get(2), "caDeNota"), 0.0);
                    if (calArr.size() > 3) as = parseDoubleSafe(extractText(calArr.get(3), "caDeNota"), 0.0);
                } else {
                    p1 = parseDoubleSafe(extractText(gradeSrc, "p1", "P1", "primerParcial", "pp"), 0.0);
                    p2 = parseDoubleSafe(extractText(gradeSrc, "p2", "P2", "segundoParcial", "sp"), 0.0);
                    pa = parseDoubleSafe(extractText(gradeSrc, "pa", "PA", "practicas", "mt"), 0.0);
                    as = parseDoubleSafe(extractText(gradeSrc, "as", "AS", "asistencia", "ef"), 0.0);
                }
                double finalScore = parseDoubleSafe(extractText(gradeSrc, "notaFinal", "final", "FINAL", "nf"), p1 + p2 + pa + as);
                String letterGrade = firstNonBlank(extractText(gradeSrc, "literal", "lit", "LIT", "cl"), "SEL");

                Map<String, Object> courseMap = new LinkedHashMap<>();
                courseMap.put("codigo", code);
                courseMap.put("nombre", title);
                courseMap.put("seccion", section);
                courseMap.put("modalidad", modality);
                courseMap.put("fechas", dates);
                courseMap.put("profesor", instructor);
                courseMap.put("aula", classroom);
                courseMap.put("dias", days);
                courseMap.put("horario", schedule);
                courseMap.put("creditos", credits);
                courseMap.put("syllabusUrl", extractText(item, "syllabusUrl"));
                courseMap.put("p1", p1);
                courseMap.put("p2", p2);
                courseMap.put("pa", pa);
                courseMap.put("as", as);
                courseMap.put("final", finalScore);
                courseMap.put("literal", letterGrade);
                courseMap.put("periodo", activeTerm);
                result.add(courseMap);
                idx++;
            }
        }
        return result;
    }

    private String buildInitials(String firstNames, String lastNames) {
        String a = (firstNames != null && !firstNames.isBlank()) ? firstNames.trim().substring(0, 1) : "S";
        String b = (lastNames != null && !lastNames.isBlank()) ? lastNames.trim().substring(0, 1)
                : ((firstNames != null && firstNames.trim().length() > 1) ? firstNames.trim().substring(1, 2) : "P");
        return (a + b).toUpperCase();
    }

    private String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v.trim();
        }
        return null;
    }

    private String extractText(JsonNode node, String... keys) {
        if (node == null || node.isNull()) return null;
        for (String key : keys) {
            if (node.has(key) && !node.get(key).isNull()) {
                JsonNode child = node.get(key);
                if (child.isValueNode()) {
                    String val = child.asText();
                    if (val != null && !val.isBlank()) {
                        return val.trim();
                    }
                }
            }
        }
        return null;
    }

    private List<String> parseDays(JsonNode item, String text) {
        if (item != null && item.has("dias") && item.get("dias").isArray()) {
            List<String> list = new ArrayList<>();
            for (JsonNode d : item.get("dias")) {
                list.add(d.asText());
            }
            if (!list.isEmpty()) return list;
        }
        if (text == null || text.isBlank()) return Collections.singletonList("M");
        String lower = text.toLowerCase();
        List<String> days = new ArrayList<>();
        if (lower.contains("lun") || lower.contains("mon") || lower.equals("m")) days.add("M");
        if (lower.contains("mar") || lower.contains("tue") || lower.equals("t")) days.add("T");
        if (lower.contains("mie") || lower.contains("mié") || lower.contains("wed") || lower.equals("w")) days.add("W");
        if (lower.contains("jue") || lower.contains("thu") || lower.equals("th")) days.add("TH");
        if (lower.contains("vie") || lower.contains("fri") || lower.equals("f")) days.add("F");
        if (lower.contains("sab") || lower.contains("sáb") || lower.contains("sat") || lower.equals("s")) days.add("S");
        if (lower.contains("dom") || lower.contains("sun") || lower.equals("su")) days.add("SU");
        return days.isEmpty() ? Collections.singletonList("M") : days;
    }

    private int parseIntSafe(String val, int fallback) {
        if (val == null || val.isBlank()) return fallback;
        try {
            return (int) Math.round(Double.parseDouble(val.replaceAll("[^0-9.]", "")));
        } catch (Exception e) {
            return fallback;
        }
    }

    private Integer parseNullableInt(String val) {
        if (val == null || val.isBlank()) return null;
        try {
            return Integer.parseInt(val.replaceAll("[^0-9]", ""));
        } catch (Exception e) {
            return null;
        }
    }

    private double parseDoubleSafe(String val, double fallback) {
        if (val == null || val.isBlank()) return fallback;
        try {
            return Double.parseDouble(val.replaceAll("[^0-9.]", ""));
        } catch (Exception e) {
            return fallback;
        }
    }
}
