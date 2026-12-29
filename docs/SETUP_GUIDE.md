# UdayamAI — Local Setup & Run Guide

## Prerequisites

- Node.js 20+
- npm
- A Google Gemini API key (`GOOGLE_GEMINI_API_KEY`) for AI appraisal and chat features.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set:
   ```env
   GOOGLE_GEMINI_API_KEY="your_gemini_api_key_here"
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

## Notes

- Deterministic modules (**10/90 concessional loan structuring**, **quarterly amortization**, and **AHP Journey Readiness**) operate without an API key.
- AI-powered endpoints (`/api/agent`, `/api/chat`, and viability scoring in `/api/advisory`) require `GOOGLE_GEMINI_API_KEY` and return structured HTTP `503`/`502`/`429` errors when unconfigured or rate-limited.
- Visit `/admin` to inspect server health, AI key status, financial engine boundary test results, and submitted feedback.
