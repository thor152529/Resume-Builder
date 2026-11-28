# Resume Builder — ATS Readiness Studio & PDF Generator

## Problem Statement

Many entry-level web resume builders provide a plain form-to-PDF preview without checking whether a candidate's resume actually meets Applicant Tracking System (ATS) heuristics—such as structured contact metadata, sufficient technical skill keywords, action-verb phrasing, and quantified impact metrics—or safely persists drafts across browser refreshes.

**Resume Builder** is a zero-backend, client-side ATS-friendly resume studio that combines live print/PDF preview (`html2pdf.js` + `@media print` fallback), `localStorage` draft persistence, XSS-safe DOM updates, and a deterministic **0–100 ATS Readiness Evaluator** (`ats-analyzer.js`) verified by an automated Node.js evaluation suite.

## System Architecture

```mermaid
flowchart LR
    Form["Candidate Input Form (index.html)"] -->|"input event"| State["localStorage Draft Persistence"]
    Form -->|"textContent"| Preview["Live ATS Resume Preview (#resume)"]
    Form -->|"evaluateResume()"| ATS["Deterministic ATS Scorer (ats-analyzer.js)"]
    ATS -->|"0-100 Score + Suggestions"| Meter["ATS Readiness Bar & Actionable Tips"]
    Preview -->|"html2pdf.js / window.print()"| PDF["ATS-Friendly Resume.pdf"]
```

## Key Engineering Fixes & Improvements

- **Deterministic ATS Scoring Engine ([ats-analyzer.js](ats-analyzer.js))**: Scores resumes across 5 weighted dimensions—Contact (`20`), Summary/Objective (`15`), Education (`15`), Technical Skills (`20`), and Action-Verb + Quantified Impact (`30`)—emitting specific improvement tips in real time.
- **UI & Reliability Upgrades ([index.html](index.html))**: Replaced implicit global DOM ID references with explicit `document.getElementById` lookups and `textContent` rendering, added `localStorage` draft persistence, a one-click sample candidate loader, `white-space: pre-line` bullet preservation, and `@media print` CSS fallback.
- **Automated Evaluation & Server**: Added zero-dependency [server.js](server.js) (`npm start`) and [scripts/evaluate.mjs](scripts/evaluate.mjs) (`npm test`) to validate canonical candidate tiers, XSS safety, and evaluator throughput.

## Evaluation & Benchmark Results

Measured locally on Node.js v24.20.0 via `npm test` (`node scripts/evaluate.mjs`):

| Test Profile / Benchmark | Measured Score / Result | Details |
| --- | --- | --- |
| Empty Profile | **0 / 100** (`Needs Improvement`) | `skills=0`, `actionVerbs=0`, `quantified=false` |
| Sparse Student Profile | **68 / 100** (`Moderate`) | `skills=4`, `actionVerbs=1`, `quantified=false` |
| Strong Engineering Candidate | **100 / 100** (`ATS Ready`) | `skills=8`, `actionVerbs=3`, `quantified=true` |
| XSS / Malformed Input (`<script>...`) | **10 / 100** (`Needs Improvement`) | Rejects invalid email/phone; `index.html` renders safely via `textContent` |
| Throughput Benchmark (10,000 evals) | **219.67 ms** (**45,523 evals/s**) | `p50 = 0.0182 ms`, `p95 = 0.0240 ms` |

## Exact Terminal Output

```text
> resume-builder@1.0.0 test
> node scripts/evaluate.mjs

=== Resume Builder ATS Evaluation & Benchmark ===
[PASS] index.html references ats-analyzer.js and uses XSS-safe textContent.
[EVAL] Empty Profile: score=0/100, tier="Needs Improvement", skills=0, actionVerbs=0, quantified=false
[EVAL] Sparse Student: score=68/100, tier="Moderate", skills=4, actionVerbs=1, quantified=false
[EVAL] Strong Engineering Candidate: score=100/100, tier="ATS Ready", skills=8, actionVerbs=3, quantified=true
[EVAL] XSS / Malformed Input: score=10/100, tier="Needs Improvement", skills=1, actionVerbs=0, quantified=false
[BENCH] ATS evaluator (10000 evaluations): total=219.67 ms, p50=0.0182 ms, p95=0.0240 ms, throughput=45523 evals/s
```

## One-Command Setup

Run the evaluation suite and start the local server:

```bash
npm test && npm start
```

Then open **http://localhost:4173** in your browser (or open `index.html` directly).
