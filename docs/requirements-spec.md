# Crimson Portal — Software Requirements Specification (SRS)

**Author:** Seidy Alcántara  
**Standard:** IEEE 830  
**Stack:** Java 21 · Spring Boot 3 · PostgreSQL 14+ (PL/pgSQL Stored Procedures) · React 18 · Google Gemini AI

---

## 1. Overview & Scope

**Crimson Portal** is a bilingual (English / Spanish) university academic platform designed around four core pillars:

1. **Academic Self-Service:** Course catalog search, *Crimson Cart* registration, weekly schedule, partial grade breakdown, dynamic degree-progress ring with *What-If* simulator, student finances, faculty grade entry, and registrar administration.
2. **Delegated Probus Academy Synchronization:** Browser bridge (`extension/`) allowing any student to authenticate directly on `academy.icda.edu.do` and synchronize their real profile, active schedule, classrooms, partial grades (`P1/P2/PA/AS`), cumulative GPA, credits, pending balance (`DOP`), and administrative calendar into PostgreSQL via `CALL sp_probus_sync(...)` without sharing credentials.
3. **Campus & Classroom Geolocation:** Spring Boot microservice (`crimson-campus`) modeling the **Santo Domingo Main Campus** and **Santiago Regional Campus**, computing Haversine geodesic distances in meters, and mapping enrolled course rooms onto interactive maps.
4. **Domain-Scoped AI Academic Advisor:** Conversational advisor (`crimson-assistant`) powered by **Google Gemini (`gemini-3.5-flash-lite`)** with three guardrail layers (domain filter + rate limiting, grounded `STUDENT_CONTEXT_JSON` system instruction, and low-temperature deterministic inference).

---

## 2. Microservices Topology & REST Contract

| Service | Runtime | Port | Primary Routes |
|---|---|---|---|
| `crimson-portal-web` (`web/`) | React 18 | `3000` | `/`, `/courses`, `/login`, `/new-user-registration`, `/dashboard?synced=true` |
| `crimson-gateway` (`services/gateway`) | Java 21 / Spring Boot | `8080` | Routes `/api/campus/**`, `/api/academic/**`, `/api/probus/**`, `/api/assistant/**` |
| `crimson-campus` (`services/campus`) | Java 21 / Spring Boot | `8081` | `GET /api/campus/campuses`, `GET /api/campus/campuses/{id}/classrooms`, `GET /api/campus/proximity`, CRUD `/api/campus/classrooms` |
| `crimson-academics` (`services/academics`) | Java 21 / Spring Boot | `8082` | CRUD `/api/academic/students`, `/api/academic/grades`, `POST /api/probus/sync`, `GET /api/probus/sync/latest` |
| `crimson-assistant` (`services/assistant` & `services/assistant-java`) | Node 20+ / Java 21 | `8083` | `POST /api/assistant/chat`, `GET /api/assistant/health` |

---

## 3. Relational Schema & Stored Procedures (`crimson_portal`)

### Tables (`db/01-schema.sql` — 9 Tables, 8 Indexes)
`campuses`, `buildings`, `classrooms`, `students`, `courses`, `enrollments`, `grades` (stored generated column `final_score`), `announcements`, `faq_entries`.

### Stored Procedures & Functions (`db/02-procedures.sql` — 12 Routines)
- `sp_student_create`, `sp_student_get`, `sp_students_list`, `sp_student_update`, `sp_student_delete`
- `sp_grade_upsert`, `sp_grades_by_student`
- `sp_classroom_create`, `sp_classrooms_by_campus`, `sp_classroom_update`, `sp_classroom_delete`
- `sp_probus_sync`

Full formatted LaTeX specification: `docs/latex/requirements-spec.tex`.
