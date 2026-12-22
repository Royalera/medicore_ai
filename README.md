# MediCore AI – Intelligent Hospital & Clinic Management System

A professional hospital ERP platform built with a Python backend and
HTML/CSS/JavaScript frontend. Only Python 3 built-in modules are used,
so no `pip install` is needed.

**Tech Stack:** Python, SQLite, HTML, CSS, JavaScript, rule-based AI
clinical support (pure Python, no external AI API key)

## How to run on Mac (easiest: single file)

1. Open Terminal (or VS Code Terminal).
2. Type `python3 ` with a space after it.
3. Drag `medicore_ai.py` from Finder into the Terminal window.
4. Press Enter. Your browser opens automatically at http://localhost:8004

Do **not** use VS Code Live Server (Go Live / port 5500) — it cannot run Python.
Folder version: run `python3 app.py` inside this folder.

## Modules

- **Dashboard:** patients, doctors, today's appointments, monthly revenue,
  AI insights, 7-day appointment chart.
- **Patients:** register, search, delete; age, gender, blood group, phone, address.
- **Doctors:** directory with specialization, fee, availability; book directly.
- **Appointments:** booking with automatic double-booking prevention,
  complete/cancel workflow, status filter.
- **Medical Records:** diagnosis, prescription and notes per patient.
- **Billing:** invoices with auto numbers (MED-YYYYMMDD-0001), mark paid,
  pending amount tracking.
- **AI Clinical Assistant:** symptom analysis with possible conditions,
  confidence, urgency level, recommended specialist, plus a vital-signs
  health risk score (temperature, SpO2, BP, blood sugar, BMI, age).
  Demonstration decision support only — not a medical diagnosis.
- **Analytics:** appointments by specialization/status, 7-day revenue chart.
- Sample doctors, patients, appointments, records and invoices load on first run.
- **Pharmacy:** medicine inventory, low-stock alerts, one-click reorder.
- **Lab Reports:** add tests, mark ready with results.
- **Beds & Wards:** department bed occupancy (ICU, Emergency, General,
  Pediatric, Maternity).
- A sample-data-only `medicore_ai_webpage.html` (in your_files) shows the
  full UI by double-clicking, but does not save; run the Python file for
  real saved data.
