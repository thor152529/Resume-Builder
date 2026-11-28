import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';

const require = createRequire(import.meta.url);
const { evaluateResume } = require('../ats-analyzer.js');

console.log('=== Resume Builder ATS Evaluation & Benchmark ===');

// 1. Validate index.html static asset integrity
const htmlPath = path.resolve(import.meta.dirname, '../index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
assert.match(html, /ats-analyzer\.js/);
assert.match(html, /textContent/);
console.log('[PASS] index.html references ats-analyzer.js and uses XSS-safe textContent.');

// 2. Evaluate 4 canonical candidate profiles
const profiles = [
  {
    name: 'Empty Profile',
    expectedTier: 'Needs Improvement',
    data: {},
  },
  {
    name: 'Sparse Student',
    expectedTier: 'Moderate',
    data: {
      name: 'Aman Verma',
      email: 'aman@example.com',
      phone: '9876543210',
      objective: 'Seeking software internship to apply web fundamentals.',
      education: 'B.Tech CSE, AKTU (2024-2028)',
      skills: 'HTML, CSS, JavaScript, Git',
      experience: 'Built a portfolio website.',
    },
  },
  {
    name: 'Strong Engineering Candidate',
    expectedTier: 'ATS Ready',
    data: {
      name: 'Rajeev Barman',
      email: 'rajeevbarman.500@gmail.com',
      phone: '+91 9876543210',
      links: 'https://github.com/thor152529',
      objective: 'Computer Science undergraduate building reliable ML systems, cybersecurity tools, and full-stack web apps.',
      education: 'B.Tech in Computer Science & Engineering, AKTU (2024-2028)',
      skills: 'Python, TypeScript, Java, SQL, Scikit-learn, React, FastAPI, Docker',
      experience: 'Engineered ScamShield AI phishing detector and evaluated 1000 URLs at 1.2 ms latency; built Railway Reservation System with MySQL.',
    },
  },
  {
    name: 'XSS / Malformed Input',
    expectedTier: 'Needs Improvement',
    data: {
      name: '<script>alert(1)</script>',
      email: 'invalid-email',
      phone: '123',
      skills: 'C++',
    },
  },
];

for (const sample of profiles) {
  const result = evaluateResume(sample.data);
  assert.equal(result.tier, sample.expectedTier, `${sample.name} tier mismatch`);
  console.log(
    `[EVAL] ${sample.name}: score=${result.score}/100, tier="${result.tier}", skills=${result.skillCount}, actionVerbs=${result.actionVerbsMatched.length}, quantified=${result.hasQuantifiedMetrics}`
  );
}

// 3. Throughput benchmark over 10,000 ATS evaluations
const N = 10_000;
const benchInput = profiles[2].data;
const latencies = new Float64Array(N);
const tStart = performance.now();
for (let i = 0; i < N; i++) {
  const t0 = performance.now();
  const out = evaluateResume(benchInput);
  latencies[i] = performance.now() - t0;
  if (out.score < 80) throw new Error('Unexpected score regression');
}
const totalMs = performance.now() - tStart;
latencies.sort();
const p50 = latencies[Math.floor(N * 0.5)];
const p95 = latencies[Math.floor(N * 0.95)];
const rps = (N / totalMs) * 1000;

console.log(
  `[BENCH] ATS evaluator (${N} evaluations): total=${totalMs.toFixed(2)} ms, p50=${p50.toFixed(4)} ms, p95=${p95.toFixed(4)} ms, throughput=${rps.toFixed(0)} evals/s`
);
