# InsightFlow

**InsightFlow** is a full-stack demo application that simulates an AI-powered middleware platform. Users submit natural-language prompts through a React client; a FastAPI backend validates requests, decides whether an AI call should proceed, and returns structured insight data with pagination metadata.

This project was built as a take-home assignment demonstrating **complex state management**, **performance-conscious UI patterns**, and **scalable full-stack architecture**.

---

## Table of Contents

- [Overview](#overview)
- [High-Level Architecture](#high-level-architecture)
- [Request Flow](#request-flow)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Backend API](#backend-api)
- [Frontend Application](#frontend-application)
- [State Management & Performance](#state-management--performance)
- [Design Decisions](#design-decisions)
- [Testing Scenarios](#testing-scenarios)

---

## Overview

InsightFlow sits between a frontend client and a hypothetical LLM service. Instead of calling a real AI provider, the backend generates insights from a local JSON data pool and stores conversation sessions in memory.

### What the app does

| Capability | Description |
|---|---|
| **Prompt submission** | Users enter a prompt and select a target language (`en`, `es`, `fr`, `de`) |
| **Validation** | Schema-based validation on both frontend (Yup) and backend (Pydantic + business rules) |
| **Clarification flow** | Short or vague prompts return `NEEDS_CLARIFICATION` before any downstream processing |
| **Insight delivery** | Valid prompts return a paginated list of structured insight objects |
| **Client-side discovery** | Debounced search and A–Z / Z–A sorting over loaded insights |
| **Pagination** | Backend paginates results (10 per page); frontend supports "Load more" |

---

## High-Level Architecture

```mermaid
flowchart TB
    subgraph Client["Browser — React SPA (localhost:5173)"]
        UI["UI Components<br/>(PromptForm, InsightsPanel, InsightTable)"]
        Yup["Yup Validation<br/>(validationSchema.js)"]
        RTK["RTK Query<br/>(insightsApi.js)"]
        Redux["Redux Store<br/>(insightsSlice.js)"]
        Hooks["Hooks & Utils<br/>(debounce, filter, sort)"]

        UI --> Yup
        UI --> RTK
        RTK --> Redux
        UI --> Hooks
        Redux --> UI
    end

    subgraph Server["FastAPI Middleware (localhost:8000)"]
        Router["HTTP Router<br/>(routers/insights.py)"]
        Schemas["Pydantic Schemas<br/>(models/schemas.py)"]
        Service["Insight Service<br/>(services/insight_service.py)"]
        Session["In-Memory Session Store<br/>(contextId → insights)"]
        Data["Local JSON Pool<br/>(data/insights_pool.json)"]

        Router --> Schemas
        Router --> Service
        Service --> Session
        Service --> Data
    end

    User(["User"]) --> UI
    RTK -- "POST /api/insights<br/>GET /api/languages" --> Router
    Router -- "SUCCESS | NEEDS_CLARIFICATION | 4xx" --> RTK
```

### Layered responsibility map

```mermaid
flowchart LR
    subgraph Frontend Layers
        direction TB
        F1["Presentation<br/>features/prompt, features/insights"]
        F2["State<br/>store/insightsSlice.js"]
        F3["API<br/>api/insightsApi.js"]
        F4["Utilities<br/>hooks/, utils/"]
        F1 --> F2
        F1 --> F3
        F1 --> F4
        F3 --> F2
    end

    subgraph Backend Layers
        direction TB
        B1["HTTP / Routing<br/>routers/insights.py"]
        B2["Validation<br/>models/schemas.py"]
        B3["Business Logic<br/>services/insight_service.py"]
        B4["Data Source<br/>data/insights_pool.json"]
        B1 --> B2
        B1 --> B3
        B3 --> B4
    end

    F3 <-->|REST JSON| B1
```

---

## Request Flow

```mermaid
sequenceDiagram
    actor User
    participant Form as PromptForm
    participant Yup as Yup Schema
    participant RTK as RTK Query
    participant API as FastAPI Router
    participant Svc as Insight Service
    participant Store as Redux Slice
    participant Panel as InsightsPanel

    User->>Form: Enter prompt + language
    Form->>Yup: Validate on change
    Yup-->>Form: Enable/disable submit

    User->>Form: Submit
    Form->>Store: setSubmissionPending()
    Form->>RTK: POST /api/insights (page=1)
    RTK->>API: JSON payload

    alt Missing/invalid input
        API-->>RTK: 400 / 422 structured error
        RTK-->>Store: setApiError()
        Store-->>Panel: ErrorAlert
    else Vague/short prompt
        API->>Svc: process_prompt()
        Svc-->>API: NEEDS_CLARIFICATION
        API-->>RTK: 200 clarification response
        RTK-->>Store: setClarificationResponse()
        Store-->>Panel: ClarificationAlert
    else Valid prompt
        API->>Svc: process_prompt()
        Svc->>Svc: Generate insights + paginate
        Svc-->>API: SUCCESS + insights + pagination
        API-->>RTK: 200 success response
        RTK-->>Store: setSuccessResponse()
        Store-->>Panel: InsightTable + LoadMore

        User->>Panel: Click "Load more"
        Panel->>RTK: POST /api/insights (page=N, contextId)
        RTK-->>Store: Append insights (append: true)
    end
```

---

## Tech Stack

### Backend

| Technology | Purpose |
|---|---|
| **Python 3** | Runtime |
| **FastAPI** | REST API framework |
| **Pydantic v2** | Request/response schema validation |
| **Uvicorn** | ASGI server |
| **JSON file store** | Dummy insight data pool |

### Frontend

| Technology | Purpose |
|---|---|
| **React 19** | UI library |
| **JavaScript (ES modules)** | Language (no TypeScript) |
| **Vite** | Dev server & build tool |
| **Redux Toolkit** | Global state management |
| **RTK Query** | API layer with caching, loading, and error states |
| **Yup** | Client-side schema validation |
| **React-Redux** | React bindings for Redux |

---

## Project Structure

```
full-stack-insightflow-app/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app, CORS, exception handlers
│   │   ├── config.py                # MIN_PROMPT_LENGTH, PAGE_SIZE, languages
│   │   ├── data/
│   │   │   └── insights_pool.json   # 25 dummy insight templates
│   │   ├── models/
│   │   │   └── schemas.py           # Pydantic request/response models
│   │   ├── routers/
│   │   │   └── insights.py          # POST /api/insights, GET /api/languages
│   │   └── services/
│   │       └── insight_service.py   # Validation, generation, pagination logic
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── insightsApi.js       # RTK Query endpoints
│   │   ├── constants/
│   │   │   └── index.js             # API URL, languages, sort options
│   │   ├── features/
│   │   │   ├── prompt/
│   │   │   │   ├── PromptForm.jsx           # Form with Yup validation
│   │   │   │   └── validationSchema.js
│   │   │   └── insights/
│   │   │       ├── InsightsPanel.jsx        # Results orchestrator
│   │   │       ├── InsightTable.jsx         # Memoized table
│   │   │       ├── InsightRow.jsx
│   │   │       ├── InsightControls.jsx      # Search + sort controls
│   │   │       ├── LoadMoreButton.jsx
│   │   │       ├── ClarificationAlert.jsx
│   │   │       ├── ErrorAlert.jsx
│   │   │       └── useFilteredInsights.js   # Memoized filter/sort hook
│   │   ├── hooks/
│   │   │   └── useDebouncedValue.js
│   │   ├── store/
│   │   │   ├── index.js             # Redux store configuration
│   │   │   └── insightsSlice.js     # Global request/response state
│   │   ├── utils/
│   │   │   └── parseApiError.js     # Normalizes API error shapes
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

---

## Getting Started

### Prerequisites

- **Python 3.11+** (3.14 supported with latest Pydantic)
- **Node.js 18+**
- **npm**

### 1. Start the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- API base URL: http://127.0.0.1:8000
- Interactive docs: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health

### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

- App URL: http://localhost:5173

### 3. Build for production

```bash
cd frontend
npm run build
npm run preview
```

### Environment variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://127.0.0.1:8000` | Backend API base URL for the frontend |

---

## Backend API

### Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/insights` | Submit a prompt and receive insights |
| `GET` | `/api/languages` | List supported ISO language codes |
| `GET` | `/health` | Health check |

### Request body — `POST /api/insights`

```json
{
  "prompt": "Analyze enterprise churn drivers in Q3",
  "targetLanguage": "en",
  "contextId": "optional-uuid-for-pagination",
  "page": 1
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `prompt` | string | Yes | User's natural-language query |
| `targetLanguage` | string | Yes | ISO code: `en`, `es`, `fr`, or `de` |
| `contextId` | UUID | No | Tracks an ongoing conversation session |
| `page` | integer | No | Page number (default: `1`) |

### Response types

#### Success (`200`)

```json
{
  "status": "SUCCESS",
  "contextId": "69554937-37a8-4bca-afe3-7d5e66de6a09",
  "message": "Insights generated successfully.",
  "insights": [
    {
      "id": "insight-1",
      "title": "Market Expansion Opportunity",
      "content": "Analysis indicates strong demand growth...",
      "category": "Strategy",
      "relevanceScore": 0.92,
      "language": "en"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 10,
    "totalItems": 25,
    "totalPages": 3,
    "hasMore": true
  }
}
```

#### Clarification needed (`200`)

Returned **before** any AI/downstream call when the prompt is too short or vague:

```json
{
  "status": "NEEDS_CLARIFICATION",
  "message": "Please provide more details about what insights you need."
}
```

**Clarification triggers:**
- Fewer than 5 characters (`MIN_PROMPT_LENGTH`)
- Known vague terms (`hi`, `help`, `test`, etc.)
- Single-word prompts under 8 characters

#### Client errors (`400` / `422`)

```json
{
  "detail": {
    "error": "INVALID_LANGUAGE",
    "message": "Target language is not supported."
  }
}
```

| Error code | HTTP | Cause |
|---|---|---|
| `MISSING_PROMPT` | 400 | Prompt is empty or whitespace-only |
| `INVALID_LANGUAGE` | 400 | Language not in supported set |
| `VALIDATION_ERROR` | 422 | Pydantic schema validation failure |

### cURL examples

**Success:**
```bash
curl -X POST http://127.0.0.1:8000/api/insights \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Analyze enterprise churn drivers in Q3","targetLanguage":"en","page":1}'
```

**Clarification required:**
```bash
curl -X POST http://127.0.0.1:8000/api/insights \
  -H "Content-Type: application/json" \
  -d '{"prompt":"hi","targetLanguage":"en"}'
```

**Invalid language:**
```bash
curl -X POST http://127.0.0.1:8000/api/insights \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Analyze enterprise churn drivers","targetLanguage":"xx"}'
```

**Load next page:**
```bash
curl -X POST http://127.0.0.1:8000/api/insights \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Analyze enterprise churn drivers in Q3","targetLanguage":"en","contextId":"<contextId-from-page-1>","page":2}'
```

---

## Frontend Application

### Part 1 — Prompt submission & validation

- **Form fields:** prompt (textarea) and target language (dropdown)
- **Yup schema validation** in `validationSchema.js`
- **Submit button disabled** until the form passes validation
- **On submit:** calls `POST /api/insights` via RTK Query and stores the result in global Redux state

### Part 2 — Results, pagination & performance

- **Insight table** displays title, content, category, relevance score, and language
- **Backend pagination** via "Load more" (uses `contextId` + incrementing `page`)
- **Debounced search** (300 ms) filters loaded insights by title, content, or category
- **Sorting** supports A–Z and Z–A by title or content
- **Memoization** via `React.memo`, `useMemo`, and `useFilteredInsights` to limit re-renders during filter/sort operations

### Response handling in the UI

| Backend response | UI behavior |
|---|---|
| `SUCCESS` | Renders insight table, search/sort controls, and pagination |
| `NEEDS_CLARIFICATION` | Shows a warning alert asking for more detail |
| `4xx` error | Shows structured error alert with error code and message |
| Loading | Disables submit / shows loading state via RTK Query |

---

## State Management & Performance

### Redux slice (`insightsSlice.js`)

Stores session-level data that RTK Query does not persist across paginated loads:

- Last submitted request (`prompt`, `targetLanguage`, `page`)
- Accumulated insights array (appended on "Load more")
- `contextId` for pagination continuity
- Response status, message, pagination metadata, and API errors

### RTK Query (`insightsApi.js`)

Handles:
- API mutation lifecycle (`isLoading`, `isError`)
- Request deduplication and cache invalidation via tag types
- Centralized base URL configuration

### Performance patterns

| Pattern | Where | Why |
|---|---|---|
| `React.memo` | Table rows, controls, alerts | Prevent child re-renders when parent state changes |
| `useMemo` | `useFilteredInsights`, panel content | Avoid recomputing filtered/sorted lists |
| `useDebouncedValue` | Search input | Reduce filter churn on every keystroke |
| `useCallback` | Form handlers, load-more | Stable function references for memoized children |

---

## Design Decisions

| Decision | Choice | Rationale |
|---|---|---|
| **Pagination owner** | Backend | Assignment requires pagination metadata from API; FE appends pages on "Load more" |
| **Search & sort owner** | Frontend (client-side) | Operates on already-loaded insights; avoids extra API calls for local discovery |
| **AI simulation** | Local JSON pool | No external LLM dependency; deterministic demo data |
| **Session storage** | In-memory dict | Sufficient for demo; keyed by `contextId` for paginated retrieval |
| **Validation** | Yup (FE) + Pydantic (BE) | Schema-based validation on both sides; BE is the source of truth |
| **State split** | RTK Query + Redux slice | RTK Query owns network state; slice owns accumulated session data |

---

## Testing Scenarios

Use these manual test cases to verify end-to-end behavior:

1. **Valid prompt** — Enter `"Analyze Q3 revenue trends for enterprise SaaS"` → expect 10 insights and a "Load more" button
2. **Pagination** — Click "Load more" twice → expect up to 25 total insights loaded across 3 pages
3. **Clarification** — Enter `"hi"` → expect clarification warning (no insights table)
4. **Invalid language** — Modify API call or use an unsupported code → expect structured error
5. **Search** — Type `"retention"` in search → table filters to matching rows (debounced)
6. **Sort** — Switch to "Title (Z-A)" → rows reorder without a new API call
7. **Submit disabled** — Clear the prompt field → submit button stays disabled

---

## License

This project is provided as a technical assignment/demo implementation.
