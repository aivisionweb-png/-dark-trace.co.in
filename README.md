# DARKTRACE — Security Operations Command Center

A responsive, defensive cybersecurity operations dashboard and training environment. Built for demonstrating incident triage, threat-event monitoring, safe threat-intelligence workflows, and analyst education.

## Stack

- React + Vite
- Recharts for analytics
- Lucide React icons
- CSS design system with responsive layouts and reduced-motion support

## Run locally

```bash
npm install
npm run dev
```

Create a production bundle:

```bash
npm run build
npm run preview
```

## Modules

- **Command Center:** security KPIs, event activity chart, severity distribution, recent incidents, and environment health.
- **Live Monitor:** simulated event stream with pause/resume, severity filters, search, and event detail views.
- **Threat Map:** fictional regional markers and sample event distribution.
- **Incidents:** searchable incident queue, detail investigation, local status changes, and analyst notes.
- **Threat Intel:** training-only indicators using reserved example IP ranges and an invalid domain. No external reputation or DNS requests.
- **Network View:** illustrative logical topology. No network discovery is performed.
- **Asset Inventory:** fictional asset list and search.
- **Simulation Lab:** defensive phishing, identity, and endpoint investigation scenarios with scoring and feedback.
- **Reports:** local incident CSV export.

## Data and safety scope

This is a **simulation and defensive training product**, not a live security service. Event traffic, regions, assets, risk scores, and intelligence verdicts are synthetic. Incident changes are saved to browser local storage. The application does not scan, probe, attack, or authenticate to external targets; it does not execute malware or exploit payloads. Training indicators use documentation-only IP ranges (TEST-NET) and the reserved `.invalid` domain suffix.

## Backend readiness

The current milestone is frontend-first and uses seeded local data. Supabase authentication, a persistent multi-user database, server-side APIs, and production telemetry integrations are not connected. Do not present the simulated metrics as real operational data.
