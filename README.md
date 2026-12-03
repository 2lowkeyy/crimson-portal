# Crimson Portal

Bilingual (EN / ES) university academic management platform built on Java 21 & Spring Boot 3 microservices, PostgreSQL stored procedures, Haversine campus/classroom geolocation, and a domain-scoped Google Gemini academic advisor.

---

## Architecture

```text
crimson-portal/
├── db/
│   ├── 01-schema.sql          # 9 normalized tables, 8 indexes, seed data
│   └── 02-procedures.sql      # 12 PL/pgSQL CRUD & sync stored procedures
├── services/
│   ├── gateway/               # Spring Boot API Gateway (:8080)
│   ├── campus/                # Campus & classroom geolocation service (:8081)
│   ├── academics/             # Student, grade & Probus sync service (:8082)
│   ├── assistant/             # Gemini AI advisor server w/ 3-layer guardrails (:8083)
│   └── assistant-java/        # Spring Boot reference implementation of advisor (:8083)
├── web/                       # React 18 bilingual portal (:3000)
├── extension/                 # Manifest V3 Probus Academy bridge extension
├── scripts/
│   └── dev.mjs                # Unified concurrent development runner
└── docs/
    ├── requirements-spec.md   # IEEE 830 SRS overview
    └── latex/
        └── requirements-spec.tex
```

---

## Prerequisites

- **Java 21+** and **Apache Maven 3.9+**
- **Node.js 20+** and **npm**
- **PostgreSQL 14+** running on `localhost:5432`

---

## Quick Start

### 1. Initialize PostgreSQL Database

```bash
createdb -U postgres crimson_portal
npm run db:init
```

### 2. Install Node Dependencies

```bash
npm run setup
```

### 3. Configure Gemini Credentials

Copy `services/assistant/.env.example` to `services/assistant/.env` and set `GEMINI_API_KEY`, or authenticate via Google Cloud Application Default Credentials:

```bash
gcloud auth application-default login
```

### 4. Start All Services

```bash
npm run dev
```

This launches the gateway (`:8080`), campus geolocation service (`:8081`), academic service (`:8082`), Gemini advisor (`:8083`), and React web portal (`http://localhost:3000`) in a single color-coded terminal.

---

## Browser Extension (Optional Probus Sync)

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select the `extension/` folder.
3. Visit `http://localhost:3000/login` and click **Sign in with Probus**.

---

