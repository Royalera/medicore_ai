"""
MediCore AI - Intelligent Hospital & Clinic Management System

Tech Stack: Python (http.server, sqlite3, datetime), HTML, CSS, JavaScript
AI-assisted clinical support: rule-based symptom analysis + vital-signs
risk scoring built in pure Python (no external AI library or API key).
This is decision support for demonstration - not a medical diagnosis.

EASIEST WAY TO RUN ON MAC (single file):
  1. Open Terminal (or VS Code Terminal)
  2. Type:  python3  then press Space
  3. Drag this file (medicore_ai.py) into the Terminal window
  4. Press Enter. Your browser will open automatically.
  Do NOT use VS Code Live Server (Go Live / port 5500) - it cannot run Python.
"""

import json
import os
import sqlite3
import threading
import webbrowser
from collections import Counter
from datetime import date, datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "medicore.db")
PORT = 8004
HOSPITAL = "MediCore AI Hospital"

STATIC_FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/style.css": ("style.css", "text/css; charset=utf-8"),
    "/app.js": ("app.js", "application/javascript; charset=utf-8"),
}

# Rule-based clinical knowledge: symptom keywords -> condition guidance
SYMPTOM_RULES = [
    {"keywords": ["chest pain", "chest tightness", "heart pain"],
     "condition": "Possible cardiac issue", "specialist": "Cardiologist",
     "urgency": "Emergency", "advice": "Seek emergency care immediately. Do not drive yourself."},
    {"keywords": ["breathless", "shortness of breath", "difficulty breathing", "wheezing"],
     "condition": "Respiratory distress", "specialist": "Pulmonologist",
     "urgency": "Emergency", "advice": "Seek emergency care immediately, especially with chest pain or blue lips."},
    {"keywords": ["fever", "high temperature", "chills"],
     "condition": "Possible viral/bacterial infection", "specialist": "General Physician",
     "urgency": "Moderate", "advice": "Rest, drink fluids, monitor temperature. See a doctor if fever exceeds 102F or lasts over 3 days."},
    {"keywords": ["cough", "cold", "sore throat", "runny nose", "sneezing"],
     "condition": "Upper respiratory infection / common cold", "specialist": "ENT Specialist",
     "urgency": "Low", "advice": "Steam inhalation, warm fluids and rest usually help. Consult if symptoms worsen after a week."},
    {"keywords": ["headache", "migraine", "dizziness", "vertigo"],
     "condition": "Migraine / tension headache", "specialist": "Neurologist",
     "urgency": "Moderate", "advice": "Rest in a dark quiet room and stay hydrated. Sudden severe headache needs emergency care."},
    {"keywords": ["stomach pain", "abdominal pain", "acidity", "vomiting", "nausea", "diarrhea", "loose motion"],
     "condition": "Gastrointestinal issue", "specialist": "Gastroenterologist",
     "urgency": "Moderate", "advice": "Eat light food, stay hydrated with ORS. Severe or persistent pain needs a doctor visit."},
    {"keywords": ["back pain", "joint pain", "knee pain", "fracture", "sprain", "body pain"],
     "condition": "Musculoskeletal problem", "specialist": "Orthopedic",
     "urgency": "Low", "advice": "Rest the affected area, apply ice for swelling. Get an X-ray if pain is severe or after an injury."},
    {"keywords": ["skin rash", "itching", "allergy", "acne", "eczema"],
     "condition": "Skin / allergy condition", "specialist": "Dermatologist",
     "urgency": "Low", "advice": "Avoid scratching and new cosmetics. Seek care urgently if lips/tongue swell or breathing is affected."},
    {"keywords": ["eye pain", "blurred vision", "red eye", "vision"],
     "condition": "Eye condition", "specialist": "Ophthalmologist",
     "urgency": "Moderate", "advice": "Avoid rubbing eyes and screen strain. Sudden vision loss is an emergency."},
    {"keywords": ["tooth pain", "dental", "gum bleeding", "cavity"],
     "condition": "Dental problem", "specialist": "Dentist",
     "urgency": "Low", "advice": "Rinse with warm salt water and book a dental check-up soon."},
    {"keywords": ["frequent urination", "burning urination", "urine infection"],
     "condition": "Possible urinary tract infection", "specialist": "Urologist",
     "urgency": "Moderate", "advice": "Drink plenty of water and get a urine test done as advised by a doctor."},
    {"keywords": ["anxiety", "depression", "stress", "insomnia", "sleep"],
     "condition": "Mental health concern", "specialist": "Psychiatrist / Psychologist",
     "urgency": "Moderate", "advice": "Regular sleep, exercise and talking to someone you trust help. Professional support is recommended."},
    {"keywords": ["high blood pressure", "bp high", "hypertension"],
     "condition": "Hypertension risk", "specialist": "Cardiologist",
     "urgency": "Moderate", "advice": "Reduce salt, exercise regularly, monitor BP and follow prescribed medication."},
    {"keywords": ["high sugar", "diabetes", "blood sugar"],
     "condition": "Diabetes management", "specialist": "Endocrinologist",
     "urgency": "Moderate", "advice": "Monitor blood sugar, follow a balanced diet and prescribed medication."},
]
URGENCY_RANK = {"Low": 1, "Moderate": 2, "High": 3, "Emergency": 4}


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS patients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL, age INTEGER, gender TEXT DEFAULT '',
                phone TEXT DEFAULT '', blood_group TEXT DEFAULT '',
                address TEXT DEFAULT '', created_at TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS doctors (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL, specialization TEXT NOT NULL,
                phone TEXT DEFAULT '', fee REAL NOT NULL DEFAULT 500,
                available TEXT DEFAULT 'Mon-Sat, 10 AM - 6 PM');
            CREATE TABLE IF NOT EXISTS appointments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER NOT NULL, doctor_id INTEGER NOT NULL,
                appt_date TEXT NOT NULL, appt_time TEXT DEFAULT '',
                reason TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'Scheduled',
                created_at TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER NOT NULL, doctor_id INTEGER,
                diagnosis TEXT NOT NULL, prescription TEXT DEFAULT '',
                notes TEXT DEFAULT '', created_at TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS beds (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ward TEXT NOT NULL, total INTEGER NOT NULL, occupied INTEGER NOT NULL DEFAULT 0);
            CREATE TABLE IF NOT EXISTS medicines (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL, stock INTEGER NOT NULL DEFAULT 0,
                reorder_level INTEGER NOT NULL DEFAULT 50);
            CREATE TABLE IF NOT EXISTS lab_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                patient_id INTEGER NOT NULL, test_name TEXT NOT NULL,
                result TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'Pending',
                created_at TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS invoices (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                invoice_no TEXT NOT NULL UNIQUE, patient_id INTEGER NOT NULL,
                description TEXT DEFAULT '', amount REAL NOT NULL,
                status TEXT NOT NULL DEFAULT 'Pending', created_at TEXT NOT NULL);
            """
        )
        if conn.execute("SELECT COUNT(*) FROM doctors").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO doctors (name, specialization, phone, fee, available) "
                "VALUES (?, ?, ?, ?, ?)",
                [
                    ("Dr. Ananya Sharma", "Cardiologist", "9822011223", 1200, "Mon-Sat, 10 AM - 4 PM"),
                    ("Dr. Rohan Patil", "General Physician", "9822033445", 600, "Mon-Sun, 9 AM - 9 PM"),
                    ("Dr. Sneha Kulkarni", "Pediatrician", "9822055667", 800, "Mon-Fri, 11 AM - 7 PM"),
                    ("Dr. Vikram Desai", "Orthopedic", "9822077889", 1000, "Tue-Sat, 12 PM - 8 PM"),
                    ("Dr. Priya Nair", "Dermatologist", "9822099001", 900, "Mon, Wed, Fri, 10 AM - 2 PM"),
                    ("Dr. Arjun Mehta", "Neurologist", "9822012345", 1500, "Mon-Sat, 4 PM - 9 PM"),
                ],
            )
        if conn.execute("SELECT COUNT(*) FROM patients").fetchone()[0] == 0:
            now = datetime.now().isoformat(timespec="seconds")
            patients = [
                ("Ramesh Jadhav", 54, "Male", "9876543210", "B+", "Kothrud, Pune"),
                ("Sunita Pawar", 38, "Female", "9876543211", "O+", "Baner, Pune"),
                ("Amit Verma", 29, "Male", "9876543212", "A+", "Hinjewadi, Pune"),
                ("Kavita Singh", 67, "Female", "9876543213", "AB+", "Wakad, Pune"),
                ("Nikhil Rao", 12, "Male", "9876543214", "O-", "Aundh, Pune"),
            ]
            ids = []
            for p in patients:
                cur = conn.execute(
                    "INSERT INTO patients (name, age, gender, phone, blood_group, address, created_at) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?)", (*p, now))
                ids.append(cur.lastrowid)
            today = date.today()
            appts = [
                (ids[0], 1, today.isoformat(), "10:30", "Chest discomfort follow-up", "Scheduled"),
                (ids[1], 2, today.isoformat(), "11:00", "Fever and weakness", "Scheduled"),
                (ids[2], 6, (today + timedelta(days=1)).isoformat(), "17:00", "Frequent headaches", "Scheduled"),
                (ids[3], 2, (today - timedelta(days=1)).isoformat(), "12:00", "BP checkup", "Completed"),
                (ids[4], 3, (today + timedelta(days=2)).isoformat(), "12:30", "Vaccination", "Scheduled"),
            ]
            conn.executemany(
                "INSERT INTO appointments (patient_id, doctor_id, appt_date, appt_time, reason, status, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?)",
                [(*a, now) for a in appts],
            )
            conn.executemany(
                "INSERT INTO records (patient_id, doctor_id, diagnosis, prescription, notes, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                [
                    (ids[0], 1, "Hypertension - controlled", "Amlodipine 5mg, once daily", "Low salt diet, walk 30 min daily", now),
                    (ids[3], 2, "Type 2 Diabetes", "Metformin 500mg, twice daily", "HbA1c review after 3 months", now),
                ],
            )
            conn.executemany(
                "INSERT INTO invoices (invoice_no, patient_id, description, amount, status, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                [
                    (f"MED-{today.strftime('%Y%m%d')}-0001", ids[0], "Cardiology consultation + ECG", 1700, "Paid", now),
                    (f"MED-{today.strftime('%Y%m%d')}-0002", ids[1], "General consultation + blood test", 1100, "Pending", now),
                    (f"MED-{today.strftime('%Y%m%d')}-0003", ids[3], "Diabetes care package", 2500, "Paid", now),
                ],
            )

        # Restore Hrishikesh's own added data exactly as in his screenshot,
        # if this database does not already have it.
        now = datetime.now().isoformat(timespec="seconds")
        jyothi = conn.execute(
            "SELECT id FROM patients WHERE name = 'Jyothi'").fetchone()
        if not jyothi:
            cur = conn.execute(
                "INSERT INTO patients (name, age, gender, phone, blood_group, address, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?)",
                ("Jyothi", None, "", "", "", "Pune", now))
            jyothi_id = cur.lastrowid
        else:
            jyothi_id = jyothi[0]
        rohan = conn.execute(
            "SELECT id FROM doctors WHERE name = 'Dr. Rohan Patil'").fetchone()
        if rohan and not conn.execute(
                "SELECT 1 FROM appointments WHERE patient_id = ? AND appt_date = '2026-12-22' "
                "AND reason = 'legs pain'", (jyothi_id,)).fetchone():
            conn.execute(
                "INSERT INTO appointments (patient_id, doctor_id, appt_date, appt_time, reason, status, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?)",
                (jyothi_id, rohan[0], "2026-12-22", "08:40", "legs pain", "Scheduled", now))
        if not conn.execute(
                "SELECT 1 FROM invoices WHERE invoice_no = 'MED-20261222-0004'").fetchone():
            conn.execute(
                "INSERT INTO invoices (invoice_no, patient_id, description, amount, status, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                ("MED-20261222-0004", jyothi_id, "Legs pain consultation", 1000, "Paid", now))

        if conn.execute("SELECT COUNT(*) FROM beds").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO beds (ward, total, occupied) VALUES (?, ?, ?)",
                [("ICU", 20, 18), ("Emergency", 30, 24), ("General Ward", 100, 65),
                 ("Pediatric", 40, 28), ("Maternity", 25, 12)])
        for med_name, med_stock, med_reorder in [
                ("Paracetamol 500mg", 12, 100), ("Amoxicillin 250mg", 45, 80),
                ("Insulin Glargine", 28, 50), ("Surgical Masks", 150, 200),
                ("ORS Sachets", 320, 100), ("Cetirizine 10mg", 210, 60),
                ("Ibuprofen 400mg", 180, 60), ("Metformin 500mg", 240, 80),
                ("Amlodipine 5mg", 160, 50), ("Omeprazole 20mg", 95, 50),
                ("Azithromycin 250mg", 70, 40), ("Vitamin D3 60K", 130, 40),
                ("Cough Syrup 100ml", 55, 30), ("Antiseptic Liquid 500ml", 40, 25),
                ("Glucose Test Strips", 85, 50), ("Disposable Gloves (Box)", 65, 30)]:
            if not conn.execute("SELECT 1 FROM medicines WHERE name = ?",
                                (med_name,)).fetchone():
                conn.execute(
                    "INSERT INTO medicines (name, stock, reorder_level) VALUES (?, ?, ?)",
                    (med_name, med_stock, med_reorder))
        if conn.execute("SELECT COUNT(*) FROM lab_reports").fetchone()[0] == 0:
            now = datetime.now().isoformat(timespec="seconds")
            first_patient = conn.execute("SELECT id FROM patients ORDER BY id LIMIT 1").fetchone()
            if first_patient:
                conn.executemany(
                    "INSERT INTO lab_reports (patient_id, test_name, result, status, created_at) "
                    "VALUES (?, ?, ?, ?, ?)",
                    [(first_patient[0], "ECG", "Normal sinus rhythm", "Ready", now),
                     (first_patient[0], "HbA1c", "", "Pending", now)])


def get_data():
    today = date.today().isoformat()
    month = today[:7]
    with get_connection() as conn:
        patients = [dict(r) for r in conn.execute(
            "SELECT * FROM patients ORDER BY id DESC").fetchall()]
        doctors = [dict(r) for r in conn.execute(
            "SELECT * FROM doctors ORDER BY specialization, name").fetchall()]
        appointments = [dict(r) for r in conn.execute(
            """SELECT a.*, p.name AS patient_name, d.name AS doctor_name,
                      d.specialization AS specialization
               FROM appointments a
               JOIN patients p ON p.id = a.patient_id
               JOIN doctors d ON d.id = a.doctor_id
               ORDER BY a.appt_date, a.appt_time""").fetchall()]
        records = [dict(r) for r in conn.execute(
            """SELECT r.*, p.name AS patient_name, d.name AS doctor_name
               FROM records r JOIN patients p ON p.id = r.patient_id
               LEFT JOIN doctors d ON d.id = r.doctor_id
               ORDER BY r.id DESC""").fetchall()]
        invoices = [dict(r) for r in conn.execute(
            """SELECT i.*, p.name AS patient_name FROM invoices i
               JOIN patients p ON p.id = i.patient_id ORDER BY i.id DESC""").fetchall()]
    with get_connection() as conn:
        beds = [dict(r) for r in conn.execute("SELECT * FROM beds ORDER BY id").fetchall()]
        medicines = [dict(r) for r in conn.execute(
            "SELECT * FROM medicines ORDER BY stock").fetchall()]
        lab_reports = [dict(r) for r in conn.execute(
            """SELECT l.*, p.name AS patient_name FROM lab_reports l
               JOIN patients p ON p.id = l.patient_id ORDER BY l.id DESC""").fetchall()]
    today_appts = [a for a in appointments if a["appt_date"] == today]
    paid = [i for i in invoices if i["status"] == "Paid"]
    pending = [i for i in invoices if i["status"] == "Pending"]
    spec_counts = Counter(a["specialization"] for a in appointments)
    status_counts = Counter(a["status"] for a in appointments)
    last7 = []
    for offset in range(6, -1, -1):
        day = (date.today() - timedelta(days=offset)).isoformat()
        last7.append({"date": day,
                      "appointments": sum(1 for a in appointments if a["appt_date"] == day),
                      "revenue": sum(i["amount"] for i in paid if i["created_at"].startswith(day))})
    return {
        "hospital": HOSPITAL, "patients": patients, "doctors": doctors,
        "beds": beds, "medicines": medicines, "lab_reports": lab_reports,
        "appointments": appointments, "records": records, "invoices": invoices,
        "stats": {
            "total_patients": len(patients), "total_doctors": len(doctors),
            "today_appointments": len(today_appts),
            "upcoming": sum(1 for a in appointments
                            if a["appt_date"] >= today and a["status"] == "Scheduled"),
            "revenue_month": sum(i["amount"] for i in paid if i["created_at"].startswith(month)),
            "pending_amount": sum(i["amount"] for i in pending),
            "pending_count": len(pending),
            "beds_total": sum(b["total"] for b in beds),
            "beds_occupied": sum(b["occupied"] for b in beds),
            "bed_occupancy_percent": round(
                sum(b["occupied"] for b in beds) / max(1, sum(b["total"] for b in beds)) * 100),
            "low_stock_medicines": sum(1 for m in medicines if m["stock"] <= m["reorder_level"]),
            "lab_pending": sum(1 for l in lab_reports if l["status"] == "Pending"),
            "lab_total": len(lab_reports),
        },
        "analytics": {
            "by_specialization": [{"label": k, "value": v} for k, v in spec_counts.most_common()],
            "by_status": [{"label": k, "value": v} for k, v in status_counts.items()],
            "last7": last7,
            "doctor_revenue": sorted(
                [{"label": d["name"],
                  "value": sum(d["fee"] for a in appointments
                               if a["doctor_id"] == d["id"] and a["status"] == "Completed")}
                 for d in doctors], key=lambda x: -x["value"]),
            "department_revenue": [
                {"label": spec,
                 "value": sum(next((d["fee"] for d in doctors if d["id"] == a["doctor_id"]), 0)
                              for a in appointments
                              if a["specialization"] == spec and a["status"] == "Completed")}
                for spec in spec_counts],
        },
    }


def analyze_symptoms(data):
    text = str(data.get("symptoms", "")).lower()
    if not text.strip():
        return None, "Please describe the symptoms."
    matches = []
    for rule in SYMPTOM_RULES:
        hits = [k for k in rule["keywords"] if k in text]
        if hits:
            matches.append({**rule, "matched": hits,
                            "confidence": min(95, 55 + 15 * len(hits))})
    matches.sort(key=lambda m: (-URGENCY_RANK[m["urgency"]], -m["confidence"]))
    # Vital-signs risk scoring
    risk = 0
    flags = []
    def num(key):
        try:
            return float(data.get(key))
        except (TypeError, ValueError):
            return None
    age, temp, spo2 = num("age"), num("temperature"), num("spo2")
    systolic, sugar, weight, height = (num("systolic"), num("sugar"),
                                       num("weight"), num("height"))
    if temp and temp >= 102:
        risk += 25; flags.append(f"High fever ({temp}F)")
    elif temp and temp >= 100.4:
        risk += 12; flags.append(f"Fever ({temp}F)")
    if spo2 and spo2 < 92:
        risk += 40; flags.append(f"Low oxygen saturation ({spo2}%) - emergency")
    elif spo2 and spo2 < 95:
        risk += 18; flags.append(f"Borderline oxygen saturation ({spo2}%)")
    if systolic and systolic >= 160:
        risk += 25; flags.append(f"Very high systolic BP ({int(systolic)})")
    elif systolic and systolic >= 140:
        risk += 14; flags.append(f"High systolic BP ({int(systolic)})")
    if sugar and sugar >= 250:
        risk += 22; flags.append(f"Very high blood sugar ({int(sugar)} mg/dL)")
    elif sugar and sugar >= 180:
        risk += 12; flags.append(f"High blood sugar ({int(sugar)} mg/dL)")
    bmi = None
    if weight and height:
        bmi = round(weight / ((height / 100) ** 2), 1)
        if bmi >= 30:
            risk += 10; flags.append(f"Obese BMI ({bmi})")
        elif bmi >= 25:
            risk += 5; flags.append(f"Overweight BMI ({bmi})")
        elif bmi < 18.5:
            risk += 6; flags.append(f"Underweight BMI ({bmi})")
    if age and age >= 65:
        risk += 10; flags.append("Senior citizen age group")
    if matches:
        risk += URGENCY_RANK[matches[0]["urgency"]] * 8
    risk = min(100, risk)
    level = ("Critical" if risk >= 70 else "High" if risk >= 45
             else "Moderate" if risk >= 22 else "Low")
    top = matches[0] if matches else None
    if level in ("Critical", "High") or (top and top["urgency"] == "Emergency"):
        care_timeline = "Seek care immediately / within a few hours. If symptoms worsen, go to emergency."
    elif level == "Moderate":
        care_timeline = "Consult a doctor within 24 hours. If symptoms worsen, seek immediate care."
    else:
        care_timeline = "Symptoms can likely be managed with self-care. Consult a doctor if they persist beyond 2-3 days."
    return {
        "matches": matches, "risk_score": risk, "risk_level": level,
        "care_timeline": care_timeline,
        "red_flags": ["Sudden severe chest pain radiating to arm or jaw",
                      "Shortness of breath or difficulty breathing",
                      "Fainting, confusion or sudden weakness",
                      "Persistent high fever above 103F",
                      "Sudden vision changes or severe headache"],
        "lifestyle": ["Drink enough water and take proper rest",
                      "Eat light, balanced meals; reduce salt, sugar and oily food",
                      "Light walking / stretching if you feel comfortable",
                      "Sleep 7-8 hours and reduce stress with breathing exercises"],
        "recommended_actions": ["Book Appointment", "Call Nurse Hotline", "View Self-Care Guide"],
        "flags": flags, "bmi": bmi,
        "recommended_specialist": matches[0]["specialist"] if matches else "General Physician",
        "disclaimer": "AI-assisted guidance for demonstration only. "
                      "This is not a medical diagnosis - please consult a doctor.",
    }, None


class MediCoreHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        print(f"{self.command} {self.path}")

    def send_json(self, payload, status=200):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length else b"{}"
        try:
            return json.loads(raw.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            return {}

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/data":
            self.send_json(get_data())
            return
        if path in STATIC_FILES:
            filename, content_type = STATIC_FILES[path]
            file_path = os.path.join(BASE_DIR, filename)
            if not os.path.exists(file_path):
                self.send_json({"error": "File not found."}, 404)
                return
            with open(file_path, "rb") as f:
                body = f.read()
            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        self.send_json({"error": "Page not found."}, 404)

    def do_POST(self):
        path = urlparse(self.path).path
        data = self.read_json()
        now = datetime.now().isoformat(timespec="seconds")
        try:
            with get_connection() as conn:
                if path == "/api/patients":
                    name = str(data.get("name", "")).strip()
                    if not name:
                        raise ValueError("Patient name is required.")
                    conn.execute(
                        "INSERT INTO patients (name, age, gender, phone, blood_group, address, created_at) "
                        "VALUES (?, ?, ?, ?, ?, ?, ?)",
                        (name, data.get("age") or None, data.get("gender", ""),
                         data.get("phone", ""), data.get("blood_group", ""),
                         data.get("address", ""), now))
                    self.send_json({"message": f"Patient {name} registered successfully."}, 201)
                elif path == "/api/doctors":
                    name = str(data.get("name", "")).strip()
                    spec = str(data.get("specialization", "")).strip()
                    if not name or not spec:
                        raise ValueError("Doctor name and specialization are required.")
                    conn.execute(
                        "INSERT INTO doctors (name, specialization, phone, fee, available) "
                        "VALUES (?, ?, ?, ?, ?)",
                        (name, spec, data.get("phone", ""),
                         float(data.get("fee") or 500), data.get("available", "")))
                    self.send_json({"message": f"{name} added to the doctor directory."}, 201)
                elif path == "/api/appointments":
                    if not data.get("patient_id") or not data.get("doctor_id") or not data.get("appt_date"):
                        raise ValueError("Select patient, doctor and appointment date.")
                    clash = conn.execute(
                        "SELECT id FROM appointments WHERE doctor_id = ? AND appt_date = ? "
                        "AND appt_time = ? AND status = 'Scheduled'",
                        (data["doctor_id"], data["appt_date"], data.get("appt_time", ""))).fetchone()
                    if clash:
                        raise ValueError("This doctor already has an appointment at that time. Please choose another slot.")
                    conn.execute(
                        "INSERT INTO appointments (patient_id, doctor_id, appt_date, appt_time, reason, status, created_at) "
                        "VALUES (?, ?, ?, ?, ?, 'Scheduled', ?)",
                        (data["patient_id"], data["doctor_id"], data["appt_date"],
                         data.get("appt_time", ""), data.get("reason", ""), now))
                    self.send_json({"message": "Appointment booked successfully."}, 201)
                elif path == "/api/records":
                    if not data.get("patient_id") or not str(data.get("diagnosis", "")).strip():
                        raise ValueError("Select a patient and enter the diagnosis.")
                    conn.execute(
                        "INSERT INTO records (patient_id, doctor_id, diagnosis, prescription, notes, created_at) "
                        "VALUES (?, ?, ?, ?, ?, ?)",
                        (data["patient_id"], data.get("doctor_id") or None,
                         data["diagnosis"], data.get("prescription", ""),
                         data.get("notes", ""), now))
                    self.send_json({"message": "Medical record saved."}, 201)
                elif path == "/api/invoices":
                    amount = float(data.get("amount") or 0)
                    if not data.get("patient_id") or amount <= 0:
                        raise ValueError("Select a patient and enter an amount above 0.")
                    count = conn.execute(
                        "SELECT COUNT(*) FROM invoices WHERE created_at LIKE ?",
                        (date.today().isoformat() + "%",)).fetchone()[0]
                    invoice_no = f"MED-{date.today().strftime('%Y%m%d')}-{count + 1:04d}"
                    conn.execute(
                        "INSERT INTO invoices (invoice_no, patient_id, description, amount, status, created_at) "
                        "VALUES (?, ?, ?, ?, ?, ?)",
                        (invoice_no, data["patient_id"], data.get("description", ""),
                         amount, data.get("status", "Pending"), now))
                    self.send_json({"message": f"Invoice {invoice_no} created."}, 201)
                elif path == "/api/medicines":
                    name = str(data.get("name", "")).strip()
                    if not name:
                        raise ValueError("Medicine name is required.")
                    conn.execute(
                        "INSERT INTO medicines (name, stock, reorder_level) VALUES (?, ?, ?)",
                        (name, int(data.get("stock") or 0), int(data.get("reorder_level") or 50)))
                    self.send_json({"message": f"Medicine {name} added to pharmacy stock."}, 201)
                elif path == "/api/lab-reports":
                    if not data.get("patient_id") or not str(data.get("test_name", "")).strip():
                        raise ValueError("Select a patient and enter the test name.")
                    conn.execute(
                        "INSERT INTO lab_reports (patient_id, test_name, result, status, created_at) "
                        "VALUES (?, ?, ?, ?, ?)",
                        (data["patient_id"], data["test_name"], data.get("result", ""),
                         data.get("status", "Pending"), now))
                    self.send_json({"message": "Lab report added."}, 201)
                elif path == "/api/ai/analyze":
                    result, error = analyze_symptoms(data)
                    if error:
                        raise ValueError(error)
                    self.send_json(result)
                else:
                    self.send_json({"error": "Page not found."}, 404)
        except ValueError as exc:
            self.send_json({"error": str(exc)}, 400)

    def do_PUT(self):
        path = urlparse(self.path).path
        data = self.read_json()
        parts = path.split("/")
        if len(parts) == 4 and parts[2] == "medicines":
            with get_connection() as conn:
                conn.execute("UPDATE medicines SET stock = stock + ? WHERE id = ?",
                             (int(data.get("add_stock") or 0), parts[3]))
            self.send_json({"message": "Pharmacy stock updated."})
        elif len(parts) == 4 and parts[2] == "lab-reports":
            with get_connection() as conn:
                conn.execute("UPDATE lab_reports SET status = 'Ready', result = ? WHERE id = ?",
                             (str(data.get("result", "")).strip(), parts[3]))
            self.send_json({"message": "Lab report marked ready."})
        elif len(parts) == 4 and parts[2] in ("appointments", "invoices"):
            table, record_id = parts[2], parts[3]
            status = str(data.get("status", "")).strip()
            allowed = (["Scheduled", "Completed", "Cancelled"] if table == "appointments"
                       else ["Pending", "Paid"])
            if status not in allowed:
                self.send_json({"error": "Invalid status."}, 400)
                return
            with get_connection() as conn:
                conn.execute(f"UPDATE {table} SET status = ? WHERE id = ?",
                             (status, record_id))
            self.send_json({"message": f"Status updated to {status}."})
        else:
            self.send_json({"error": "Page not found."}, 404)

    def do_DELETE(self):
        path = urlparse(self.path).path
        parts = path.split("/")
        if len(parts) == 4 and parts[2] in ("patients", "doctors"):
            with get_connection() as conn:
                conn.execute(f"DELETE FROM {parts[2]} WHERE id = ?", (parts[3],))
            self.send_json({"message": "Deleted successfully."})
        else:
            self.send_json({"error": "Page not found."}, 404)


def main():
    init_db()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), MediCoreHandler)
    print("=" * 56)
    print("   MediCore AI - Hospital & Clinic Management System")
    print("=" * 56)
    print(f"Open this in your browser:  http://localhost:{PORT}")
    print("Press Control + C in this terminal to stop the server.")
    threading.Timer(0.8, lambda: webbrowser.open(f"http://localhost:{PORT}")).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped. Bye!")


if __name__ == "__main__":
    main()
