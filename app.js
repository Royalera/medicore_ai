let data = null;
const TITLES = {
  dashboard: ["Dashboard", "Hospital operations at a glance"],
  patients: ["Patients", "Register and manage patient records"],
  doctors: ["Doctors", "Doctor directory and specializations"],
  appointments: ["Appointments", "Book and manage patient appointments"],
  records: ["Medical Records", "Diagnosis, prescriptions and clinical notes"],
  lab: ["Lab Reports", "Test requests and report status"],
  pharmacy: ["Pharmacy", "Medicine stock and low-stock alerts"],
  beds: ["Beds & Wards", "Ward-wise bed occupancy"],
  billing: ["Billing", "Invoices, payments and revenue"],
  ai: ["AI Clinical Assistant", "AI-assisted symptom analysis and health risk scoring"],
  analytics: ["Analytics", "Hospital performance and trends"]
};
function rupees(n) {
  return "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}
function esc(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : String(text);
  return div.innerHTML;
}
function showMessage(text, type) {
  const box = document.getElementById("message");
  box.textContent = text; box.className = "message " + type; box.hidden = false;
  setTimeout(() => { box.hidden = true; }, 4500);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
async function api(method, path, payload) {
  if (demoMode && method !== "GET") {
    if (path === "/api/ai/analyze") return demoAi(payload || {});
    return { message: "Demo page: this change is not saved. Run medicore_ai.py to save real data." };
  }
  const response = await fetch(path, {
    method, headers: { "Content-Type": "application/json" },
    body: payload ? JSON.stringify(payload) : undefined
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Something went wrong.");
  return result;
}

// ---------- Demo mode (when opened as a plain web page without Python) ----------
let demoMode = false;
function demoData() {
  const today = new Date(); const iso = (offset) => {
    const d = new Date(today); d.setDate(today.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };
  const doctors = [
    {id:1,name:"Dr. Ananya Sharma",specialization:"Cardiologist",phone:"9822011223",fee:1200,available:"Mon-Sat, 10 AM - 6 PM"},
    {id:2,name:"Dr. Rohan Patil",specialization:"General Physician",phone:"9822033445",fee:600,available:"Mon-Sun, 9 AM - 9 PM"},
    {id:3,name:"Dr. Sneha Kulkarni",specialization:"Pediatrician",phone:"9822055667",fee:800,available:"Mon-Fri, 11 AM - 7 PM"},
    {id:4,name:"Dr. Vikram Desai",specialization:"Orthopedic",phone:"9822077889",fee:1000,available:"Tue-Sat, 10 AM - 5 PM"},
    {id:5,name:"Dr. Priya Nair",specialization:"Dermatologist",phone:"9822099001",fee:900,available:"Mon, Wed, Fri"},
    {id:6,name:"Dr. Arjun Mehta",specialization:"Neurologist",phone:"9822010102",fee:1500,available:"Mon-Sat, 12 PM - 8 PM"}];
  const patients = [
    {id:1,name:"Ramesh Jadhav",age:58,gender:"Male",phone:"9876543210",blood_group:"B+",address:"Pune"},
    {id:2,name:"Sunita Pawar",age:45,gender:"Female",phone:"9876543211",blood_group:"O+",address:"Pune"},
    {id:3,name:"Amit Verma",age:32,gender:"Male",phone:"9876543212",blood_group:"A+",address:"Mumbai"},
    {id:4,name:"Kavita Singh",age:29,gender:"Female",phone:"9876543213",blood_group:"AB+",address:"Pune"},
    {id:5,name:"Nikhil Rao",age:41,gender:"Male",phone:"9876543214",blood_group:"O-",address:"Nashik"},
    {id:6,name:"Jyothi",age:"",gender:"",phone:"",blood_group:"",address:"Pune"}];
  const appt = (id,pid,did,off,time,reason,status) => ({id,patient_id:pid,doctor_id:did,
    patient_name:patients[pid-1].name,doctor_name:doctors[did-1].name,
    specialization:doctors[did-1].specialization,appt_date:iso(off),appt_time:time,reason,status});
  const appointments = [
    appt(1,1,1,0,"10:30","Chest pain follow-up","Scheduled"),
    appt(2,2,2,0,"11:00","Fever and weakness","Scheduled"),
    appt(3,3,3,1,"12:00","Child vaccination","Scheduled"),
    appt(4,4,5,2,"16:00","Skin allergy check","Scheduled"),
    appt(5,5,2,-1,"09:30","General health checkup","Completed"),
    appt(6,6,2,0,"08:40","legs pain","Scheduled")];
  const invoices = [
    {id:1,patient_id:1,patient_name:"Ramesh Jadhav",invoice_no:"MED-DEMO-0001",description:"Cardiology consultation + ECG",amount:2200,status:"Paid",created_at:iso(0)},
    {id:2,patient_id:2,patient_name:"Sunita Pawar",invoice_no:"MED-DEMO-0002",description:"General consultation",amount:600,status:"Paid",created_at:iso(0)},
    {id:3,patient_id:4,patient_name:"Kavita Singh",invoice_no:"MED-DEMO-0003",description:"Dermatology consultation",amount:1100,status:"Pending",created_at:iso(0)}];
  const beds = [{id:1,ward:"ICU",total:20,occupied:18},{id:2,ward:"Emergency",total:30,occupied:24},
    {id:3,ward:"General Ward",total:100,occupied:65},{id:4,ward:"Pediatric",total:40,occupied:28},
    {id:5,ward:"Maternity",total:25,occupied:12}];
  const medicines = [{id:1,name:"Paracetamol 500mg",stock:12,reorder_level:100},
    {id:2,name:"Amoxicillin 250mg",stock:45,reorder_level:80},
    {id:3,name:"Insulin Glargine",stock:28,reorder_level:50},
    {id:4,name:"Surgical Masks",stock:150,reorder_level:200},
    {id:5,name:"ORS Sachets",stock:320,reorder_level:100},
    {id:6,name:"Cetirizine 10mg",stock:210,reorder_level:60}];
  const last7 = Array.from({length:7},(_,i)=>({date:iso(i-6),
    appointments:[1,2,0,3,2,1,2][i], revenue:[600,1200,0,2200,600,900,2800][i]}));
  return { hospital:"MediCore AI Hospital", patients, doctors, appointments,
    records:[{id:1,patient_id:1,patient_name:"Ramesh Jadhav",doctor_name:"Dr. Ananya Sharma",
      diagnosis:"Hypertension",prescription:"Amlodipine 5mg once daily",notes:"Low-salt diet, daily walk",
      created_at:iso(0)}],
    invoices, beds, medicines,
    lab_reports:[{id:1,patient_id:1,patient_name:"Ramesh Jadhav",test_name:"ECG",
      result:"Normal sinus rhythm",status:"Ready",created_at:iso(0)},
      {id:2,patient_id:1,patient_name:"Ramesh Jadhav",test_name:"HbA1c",result:"",
      status:"Pending",created_at:iso(0)}],
    stats:{total_patients:5,total_doctors:6,today_appointments:2,upcoming:4,
      revenue_month:2800,pending_amount:1100,pending_count:1,beds_total:215,beds_occupied:147,
      bed_occupancy_percent:68,low_stock_medicines:4,lab_pending:1,lab_total:2},
    analytics:{by_specialization:[{label:"General Physician",value:2},{label:"Cardiologist",value:1},
      {label:"Pediatrician",value:1},{label:"Dermatologist",value:1}],
      by_status:[{label:"Scheduled",value:4},{label:"Completed",value:1}],
      last7, doctor_revenue:doctors.map(d=>({label:d.name,value:d.id===2?600:0})),
      department_revenue:[{label:"General Physician",value:600},{label:"Cardiologist",value:0}]} };
}

async function loadData() {
  try { data = await api("GET", "/api/data"); renderAll(); }
  catch (e) { showMessage("Could not connect to the Python server. Is MediCore AI running?", "error"); }
}
function showView(name) {
  document.querySelectorAll(".nav-item").forEach(n =>
    n.classList.toggle("active", n.dataset.view === name));
  document.querySelectorAll(".view").forEach(v =>
    v.classList.toggle("active", v.id === "view-" + name));
  document.getElementById("pageTitle").textContent = TITLES[name][0];
  document.getElementById("pageSub").textContent = TITLES[name][1];
}
document.querySelectorAll(".nav-item").forEach(n =>
  n.addEventListener("click", () => showView(n.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b =>
  b.addEventListener("click", () => showView(b.dataset.goto)));

function patientOptions(selected) {
  return '<option value="">Select patient</option>' + data.patients.map(p =>
    `<option value="${p.id}" ${p.id === selected ? "selected" : ""}>${esc(p.name)} (${p.age || "?"} yrs)</option>`).join("");
}
function doctorOptions(selected, optional) {
  return `<option value="">${optional ? "Select doctor (optional)" : "Select doctor"}</option>` +
    data.doctors.map(d =>
      `<option value="${d.id}" ${d.id === selected ? "selected" : ""}>${esc(d.name)} — ${esc(d.specialization)}</option>`).join("");
}
function fillSelects() {
  ["apptPatient", "recPatient", "invPatient", "labPatient"].forEach(id =>
    document.getElementById(id).innerHTML = patientOptions());
  document.getElementById("apptDoctor").innerHTML = doctorOptions();
  document.getElementById("recDoctor").innerHTML = doctorOptions(null, true);
}

function apptRow(a, actions) {
  return `<div class="row"><div>
      <div class="title">${esc(a.patient_name)} → ${esc(a.doctor_name)}</div>
      <div class="meta">${esc(a.specialization)} · ${a.appt_date} ${a.appt_time || ""}
      ${a.reason ? "· " + esc(a.reason) : ""}</div></div>
    <div><span class="badge ${a.status}">${a.status}</span>${actions || ""}</div></div>`;
}
function renderDashboard() {
  const s = data.stats;
  const hour = new Date().getHours();
  document.getElementById("greeting").textContent =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  document.getElementById("heroDate").textContent =
    new Date().toLocaleDateString("en-IN",
      { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  document.getElementById("dashStats").innerHTML = `
    <div class="stat"><label>🧑‍🤝‍🧑 TOTAL PATIENTS</label><span>${s.total_patients}</span></div>
    <div class="stat"><label>📅 TODAY'S APPOINTMENTS</label><span>${s.today_appointments}</span>
      <div class="sub">${s.upcoming} upcoming</div></div>
    <div class="stat"><label>🩺 DOCTORS</label><span>${s.total_doctors}</span></div>
    <div class="stat"><label>🛏 BED OCCUPANCY</label><span>${s.bed_occupancy_percent}%</span>
      <div class="sub">${s.beds_occupied} of ${s.beds_total} beds occupied</div></div>
    <div class="stat"><label>🧾 REVENUE THIS MONTH</label><span>${rupees(s.revenue_month)}</span>
      <div class="sub">${rupees(s.pending_amount)} pending</div></div>`;
  const today = new Date().toISOString().slice(0, 10);
  const todays = data.appointments.filter(a => a.appt_date === today);
  document.getElementById("todayAppts").innerHTML = todays.length
    ? todays.map(a => apptRow(a)).join("")
    : '<p class="empty">No appointments today.</p>';
  renderSchedule(selectedDate);
  // Queue donut from appointment statuses
  const counts = { Scheduled: 0, Completed: 0, Cancelled: 0 };
  data.appointments.forEach(a => { if (counts[a.status] !== undefined) counts[a.status]++; });
  const total = Math.max(1, data.appointments.length);
  const p1 = counts.Scheduled / total * 100;
  const p2 = p1 + counts.Completed / total * 100;
  document.getElementById("queueDonut").style.background =
    `conic-gradient(#0284c7 0 ${p1}%, #14b8a6 ${p1}% ${p2}%, #fda4af ${p2}% 100%)`;
  document.getElementById("queueTotal").textContent = data.appointments.length;
  document.getElementById("queueLegend").innerHTML = [
    ["#0284c7", "Waiting / Scheduled", counts.Scheduled],
    ["#14b8a6", "Completed", counts.Completed],
    ["#fda4af", "Cancelled", counts.Cancelled]
  ].map(([color, label, value]) => `<div class="legend-row">
      <span class="legend-dot" style="background:${color}"></span>
      ${label} &nbsp;<strong>${value} (${Math.round(value / total * 100)}%)</strong></div>`).join("");
  renderBars("weekChart", data.analytics.last7.map(d =>
    ({ label: d.date.slice(5), value: d.appointments })));
  // Pharmacy alerts + department status
  const low = data.medicines.filter(m => m.stock <= m.reorder_level);
  document.getElementById("pharmacyAlertCount").textContent = low.length + " Low Stock";
  document.getElementById("pharmacyAlerts").innerHTML = low.length
    ? low.slice(0, 4).map(m => `<div class="row"><div>
        <div class="title">⚠️ ${esc(m.name)}</div>
        <div class="meta">${m.stock <= m.reorder_level / 4 ? "Critical" : "Low"}: ${m.stock} units left</div></div>
        <button class="small-btn" onclick="restock(${m.id})">Reorder +100</button></div>`).join("")
    : '<p class="empty">All medicines in good stock. ✅</p>';
  document.getElementById("deptStatus").innerHTML = bedBars(data.beds);
  // Notifications
  const notes = [];
  data.lab_reports.filter(l => l.status === "Ready").slice(0, 2).forEach(l =>
    notes.push(`🧪 Lab report (${esc(l.test_name)}) is ready for ${esc(l.patient_name)}.`));
  if (s.lab_pending) notes.push(`🧪 ${s.lab_pending} lab report(s) pending review.`);
  if (low.length) notes.push(`💊 ${low.length} medicine(s) low in pharmacy stock.`);
  if (s.pending_count) notes.push(`🧾 ${s.pending_count} invoice(s) pending payment (${rupees(s.pending_amount)}).`);
  notes.push(`📅 ${s.upcoming} upcoming appointment(s) scheduled.`);
  const notesHtml = notes.map(n => `<div class="row"><span>${n}</span></div>`).join("");
  document.getElementById("notifications").innerHTML = notesHtml;
  document.getElementById("bellList").innerHTML = notesHtml;
  document.getElementById("bellDot").style.display = notes.length ? "" : "none";
  // Badges
  const labBadge = document.getElementById("labBadge");
  labBadge.textContent = s.lab_pending; labBadge.hidden = !s.lab_pending;
  const phBadge = document.getElementById("pharmacyBadge");
  phBadge.textContent = low.length; phBadge.hidden = !low.length;
  renderCalendar();
}
function bedBars(beds) {
  return beds.map(b => {
    const pct = Math.round(b.occupied / Math.max(1, b.total) * 100);
    const cls = pct >= 85 ? "red" : pct >= 70 ? "amber" : "";
    return `<div class="hbar-row"><span>${esc(b.ward)}</span>
      <div class="hbar-track"><div class="hbar-fill ${cls}" style="width:${pct}%"></div></div>
      <strong>${b.occupied}/${b.total}</strong></div>`;
  }).join("");
}
let selectedDate = new Date().toISOString().slice(0, 10);
function renderSchedule(dateIso) {
  selectedDate = dateIso;
  const dayAppts = data.appointments.filter(a => a.appt_date === dateIso);
  const label = new Date(dateIso + "T00:00:00").toLocaleDateString("en-IN",
    { weekday: "long", day: "numeric", month: "long" });
  document.getElementById("scheduleTitle").textContent =
    (dateIso === new Date().toISOString().slice(0, 10) ? "Today's Schedule" : "Schedule") +
    " — " + label;
  document.getElementById("todaySchedule").innerHTML = dayAppts.length
    ? dayAppts.map(a => `<div class="row"><div><strong>${a.appt_time || "—"}</strong>
        <div class="meta">${esc(a.patient_name)} → ${esc(a.doctor_name)}<br>
        ${esc(a.reason || "Consultation")}</div></div>
        <span class="badge ${a.status}">${a.status}</span></div>`).join("")
    : `<p class="empty">No appointments on ${label}.<br>
       <button class="link-btn" onclick="showView('appointments')">Book one →</button></p>`;
  document.querySelectorAll(".cal-grid .day").forEach(el =>
    el.classList.toggle("selected", el.dataset.date === dateIso));
}
function renderCalendar() {
  const now = new Date();
  const year = now.getFullYear(), month = now.getMonth();
  document.getElementById("calendarTitle").textContent =
    now.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const apptDays = new Set(data.appointments
    .filter(a => a.appt_date.startsWith(now.toISOString().slice(0, 7)))
    .map(a => Number(a.appt_date.slice(8, 10))));
  let html = ["SUN","MON","TUE","WED","THU","FRI","SAT"]
    .map(d => `<div class="dow">${d}</div>`).join("");
  for (let i = 0; i < firstDay; i++) html += "<div></div>";
  for (let day = 1; day <= daysInMonth; day++) {
    const isoDay = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    html += `<div class="day ${day === now.getDate() ? "today" : ""}
      ${apptDays.has(day) ? "has-appt" : ""} ${isoDay === selectedDate ? "selected" : ""}"
      data-date="${isoDay}" title="Click to see appointments">${day}</div>`;
  }
  document.getElementById("miniCalendar").innerHTML =
    `<div class="cal-grid">${html}</div>`;
  document.querySelectorAll(".cal-grid .day").forEach(el =>
    el.addEventListener("click", () => renderSchedule(el.dataset.date)));
}
async function restock(id) {
  try {
    const result = await api("PUT", "/api/medicines/" + id, { add_stock: 100 });
    showMessage(result.message, "success"); await loadData();
  } catch (e) { showMessage(e.message, "error"); }
}
function renderBars(id, items) {
  const max = Math.max(1, ...items.map(i => i.value));
  document.getElementById(id).innerHTML = items.map(i => `
    <div class="bar-wrap"><div class="bar-value">${i.value}</div>
      <div class="bar" style="height:${Math.max(4, i.value / max * 105)}px"></div>
      <div class="bar-label">${i.label}</div></div>`).join("");
}
function renderPatients() {
  const q = document.getElementById("patientSearch").value.toLowerCase();
  const list = data.patients.filter(p =>
    p.name.toLowerCase().includes(q) || (p.phone || "").includes(q));
  document.getElementById("patientList").innerHTML = list.length
    ? list.map(p => `<div class="row"><div>
        <div class="title">${esc(p.name)} <span class="meta">#${p.id}</span></div>
        <div class="meta">${p.age || "?"} yrs · ${esc(p.gender || "—")} ·
          Blood: ${esc(p.blood_group || "—")} · 📞 ${esc(p.phone || "—")}
          ${p.address ? "· 📍 " + esc(p.address) : ""}</div></div>
        <button class="small-btn danger" onclick="deleteItem('patients', ${p.id})">Delete</button>
      </div>`).join("")
    : '<p class="empty">No patients found.</p>';
}
document.getElementById("patientSearch").addEventListener("input", renderPatients);
function renderDoctors() {
  document.getElementById("doctorGrid").innerHTML = data.doctors.map(d => `
    <div class="doctor-card"><div class="doctor-avatar">🩺</div>
      <h3>${esc(d.name)}</h3><div class="spec">${esc(d.specialization)}</div>
      <div class="meta">📞 ${esc(d.phone || "—")}<br>🕐 ${esc(d.available || "—")}<br>
      Consultation: <strong>${rupees(d.fee)}</strong></div>
      <div style="margin-top:14px">
        <button class="small-btn" onclick="bookWithDoctor(${d.id})">Book Appointment</button>
        <button class="small-btn danger" onclick="deleteItem('doctors', ${d.id})">Delete</button>
      </div></div>`).join("");
}
function bookWithDoctor(id) {
  showView("appointments");
  document.getElementById("apptDoctor").value = id;
}
function renderAppointments() {
  const colors = ["#fef3c7", "#ccfbf1", "#dbeafe", "#fce7f3", "#e0e7ff"];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  document.getElementById("weekCalendar").innerHTML =
    Array.from({ length: 7 }, (_, i) => {
      const day = new Date(today); day.setDate(today.getDate() + i);
      const iso = day.toISOString().slice(0, 10);
      const dayAppts = data.appointments.filter(a => a.appt_date === iso);
      return `<div class="week-day ${i === 0 ? "today" : ""}">
        <h4>${day.toLocaleDateString("en-IN", { weekday: "short" })} ${day.getDate()}</h4>
        ${dayAppts.length ? dayAppts.map((a, j) => `
          <div class="week-appt" style="background:${colors[j % colors.length]}">
            <strong>${esc(a.patient_name)}</strong><br>
            ${a.appt_time || ""} · ${esc(a.doctor_name)}<br>${esc(a.reason || "Consultation")}
          </div>`).join("") : '<div class="meta">No appointments</div>'}
      </div>`;
    }).join("");
  const filter = document.getElementById("apptFilter").value;
  const list = data.appointments.filter(a => filter === "All" || a.status === filter);
  document.getElementById("apptList").innerHTML = list.length
    ? list.map(a => apptRow(a, a.status === "Scheduled" ? `
        <button class="small-btn" onclick="setStatus('appointments', ${a.id}, 'Completed')">Complete</button>
        <button class="small-btn danger" onclick="setStatus('appointments', ${a.id}, 'Cancelled')">Cancel</button>` : ""
      )).join("")
    : '<p class="empty">No appointments found.</p>';
}
document.getElementById("apptFilter").addEventListener("change", renderAppointments);
function renderRecords() {
  const q = document.getElementById("recordSearch").value.toLowerCase();
  const list = data.records.filter(r =>
    r.patient_name.toLowerCase().includes(q) || r.diagnosis.toLowerCase().includes(q));
  document.getElementById("recordList").innerHTML = list.length
    ? list.map(r => `<div class="row"><div>
        <div class="title">${esc(r.patient_name)} — ${esc(r.diagnosis)}</div>
        <div class="meta">${r.doctor_name ? esc(r.doctor_name) + " · " : ""}${r.created_at.slice(0, 10)}
        ${r.prescription ? "<br>💊 " + esc(r.prescription) : ""}
        ${r.notes ? "<br>📝 " + esc(r.notes) : ""}</div></div></div>`).join("")
    : '<p class="empty">No medical records found.</p>';
}
document.getElementById("recordSearch").addEventListener("input", renderRecords);
function renderBilling() {
  const s = data.stats;
  document.getElementById("billingStats").innerHTML = `
    <div class="stat"><label>REVENUE THIS MONTH</label><span>${rupees(s.revenue_month)}</span></div>
    <div class="stat"><label>PENDING AMOUNT</label><span>${rupees(s.pending_amount)}</span></div>
    <div class="stat"><label>PENDING INVOICES</label><span>${s.pending_count}</span></div>
    <div class="stat"><label>TOTAL INVOICES</label><span>${data.invoices.length}</span></div>`;
  document.getElementById("invoiceList").innerHTML = data.invoices.length
    ? data.invoices.map(i => `<div class="row"><div>
        <div class="title">${esc(i.invoice_no)} — ${esc(i.patient_name)}</div>
        <div class="meta">${esc(i.description || "")} · ${i.created_at.slice(0, 10)}</div></div>
        <div><strong>${rupees(i.amount)}</strong>
        <span class="badge ${i.status}">${i.status}</span>
        ${i.status === "Pending"
          ? `<button class="small-btn" onclick="setStatus('invoices', ${i.id}, 'Paid')">Mark Paid</button>`
          : `<button class="small-btn" onclick="printBill(${i.id})">🖨 Print Bill</button>`}
        </div></div>`).join("")
    : '<p class="empty">No invoices yet.</p>';
}
function printBill(id) {
  const inv = data.invoices.find(i => i.id === id);
  if (!inv) return;
  document.getElementById("billPrintArea").innerHTML = `
    <div class="bill">
      <div class="bill-head"><h2>✚ MediCore AI Hospital</h2>
        <div class="meta">Multi-Speciality Hospital, Pune · Phone: 1800-123-4567</div>
        <strong>PAID BILL / RECEIPT</strong></div>
      <div class="bill-row"><span>Bill Number</span><strong>${esc(inv.invoice_no)}</strong></div>
      <div class="bill-row"><span>Date</span><span>${inv.created_at.slice(0, 10)}</span></div>
      <div class="bill-row"><span>Patient Name</span><strong>${esc(inv.patient_name)}</strong></div>
      <div class="bill-row"><span>Description</span><span>${esc(inv.description || "Hospital services")}</span></div>
      <div class="bill-row"><span>Payment Status</span><strong>${inv.status}</strong></div>
      <div class="bill-row bill-total"><span>Total Paid</span><span>${rupees(inv.amount)}</span></div>
      <div style="text-align:center"><span class="paid-stamp">PAID</span>
        <p class="meta" style="margin-top:14px">Thank you for choosing MediCore AI Hospital.<br>
        This is a computer-generated bill.</p></div>
    </div>`;
  document.getElementById("printModal").hidden = false;
}
function renderLab() {
  document.getElementById("labList").innerHTML = data.lab_reports.length
    ? data.lab_reports.map(l => `<div class="row"><div>
        <div class="title">🧪 ${esc(l.test_name)} — ${esc(l.patient_name)}</div>
        <div class="meta">${l.created_at.slice(0, 10)}
        ${l.result ? "· Result: " + esc(l.result) : ""}</div></div>
        <div><span class="badge ${l.status}">${l.status}</span>
        ${l.status === "Pending"
          ? `<button class="small-btn" onclick="markLabReady(${l.id})">Mark Ready</button>` : ""}
        </div></div>`).join("")
    : '<p class="empty">No lab reports yet.</p>';
}
async function markLabReady(id) {
  const result = prompt("Enter the lab result:");
  if (result === null) return;
  try {
    const r = await api("PUT", "/api/lab-reports/" + id, { result });
    showMessage(r.message, "success"); await loadData();
  } catch (e) { showMessage(e.message, "error"); }
}
function renderPharmacy() {
  document.getElementById("medicineList").innerHTML = data.medicines.length
    ? data.medicines.map(m => {
        const low = m.stock <= m.reorder_level;
        return `<div class="row"><div>
          <div class="title">${low ? "⚠️ " : "💊 "}${esc(m.name)}</div>
          <div class="meta">Stock: <strong>${m.stock}</strong> · Reorder level: ${m.reorder_level}</div></div>
          <div><span class="badge ${low ? "Pending" : "Paid"}">${low ? "Low Stock" : "In Stock"}</span>
          <button class="small-btn" onclick="restock(${m.id})">Reorder +100</button></div></div>`;
      }).join("")
    : '<p class="empty">No medicines yet.</p>';
}
function renderBeds() {
  const s = data.stats;
  document.getElementById("bedStats").innerHTML = `
    <div class="stat"><label>TOTAL BEDS</label><span>${s.beds_total}</span></div>
    <div class="stat"><label>OCCUPIED</label><span>${s.beds_occupied}</span></div>
    <div class="stat"><label>AVAILABLE</label><span>${s.beds_total - s.beds_occupied}</span></div>
    <div class="stat"><label>OCCUPANCY</label><span>${s.bed_occupancy_percent}%</span></div>`;
  document.getElementById("bedList").innerHTML = bedBars(data.beds);
}
function renderAnalytics() {
  const s = data.stats;
  document.getElementById("analyticsStats").innerHTML = `
    <div class="stat gradient-1"><label>💰 TOTAL REVENUE (MONTH)</label><span>${rupees(s.revenue_month)}</span></div>
    <div class="stat gradient-2"><label>📅 APPOINTMENTS</label><span>${data.appointments.length}</span></div>
    <div class="stat gradient-3"><label>🧪 LAB TESTS</label><span>${s.lab_total}</span>
      <div class="sub">${s.lab_pending} pending</div></div>
    <div class="stat gradient-4"><label>🧾 INVOICES</label><span>${data.invoices.length}</span></div>
    <div class="stat gradient-5"><label>🧑‍🤝‍🧑 TOTAL PATIENTS</label><span>${s.total_patients}</span></div>`;
  const hbars = (items) => {
    const max = Math.max(1, ...items.map(i => i.value));
    return items.length ? items.map(i => `
      <div class="hbar-row"><span>${esc(i.label)}</span>
        <div class="hbar-track"><div class="hbar-fill" style="width:${i.value / max * 100}%"></div></div>
        <strong>${i.value}</strong></div>`).join("")
      : '<p class="empty">No data yet.</p>';
  };
  const moneyBars = (items) => {
    const max = Math.max(1, ...items.map(i => i.value));
    return items.length ? items.map(i => `
      <div class="hbar-row"><span>${esc(i.label)}</span>
        <div class="hbar-track"><div class="hbar-fill" style="width:${i.value / max * 100}%"></div></div>
        <strong>${rupees(i.value)}</strong></div>`).join("")
      : '<p class="empty">No completed visits yet.</p>';
  };
  document.getElementById("doctorRevenue").innerHTML = moneyBars(data.analytics.doctor_revenue);
  document.getElementById("deptRevenue").innerHTML = moneyBars(data.analytics.department_revenue);
  document.getElementById("specChart").innerHTML = hbars(data.analytics.by_specialization);
  document.getElementById("statusChart").innerHTML = hbars(data.analytics.by_status);
  renderBars("revenueChart", data.analytics.last7.map(d =>
    ({ label: d.date.slice(5), value: d.revenue })));
}
function renderAll() {
  fillSelects(); renderDashboard(); renderPatients(); renderDoctors();
  renderAppointments(); renderRecords(); renderLab(); renderPharmacy();
  renderBeds(); renderBilling(); renderAnalytics();
}
async function setStatus(table, id, status) {
  try {
    const result = await api("PUT", `/api/${table}/${id}`, { status });
    showMessage(result.message, "success"); await loadData();
  } catch (e) { showMessage(e.message, "error"); }
}
async function deleteItem(table, id) {
  if (!confirm("Are you sure you want to delete this?")) return;
  try {
    const result = await api("DELETE", `/api/${table}/${id}`);
    showMessage(result.message, "success"); await loadData();
  } catch (e) { showMessage(e.message, "error"); }
}
function bindForm(id, path, build) {
  document.getElementById(id).addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const result = await api("POST", path, build());
      showMessage(result.message, "success");
      event.target.reset(); await loadData();
    } catch (e) { showMessage(e.message, "error"); }
  });
}
const val = id => document.getElementById(id).value.trim();
bindForm("patientForm", "/api/patients", () => ({
  name: val("patName"), age: val("patAge"), gender: val("patGender"),
  phone: val("patPhone"), blood_group: val("patBlood"), address: val("patAddress")
}));
bindForm("doctorForm", "/api/doctors", () => ({
  name: val("docName"), specialization: val("docSpec"), phone: val("docPhone"),
  fee: val("docFee"), available: val("docAvailable")
}));
bindForm("apptForm", "/api/appointments", () => ({
  patient_id: val("apptPatient"), doctor_id: val("apptDoctor"),
  appt_date: val("apptDate"), appt_time: val("apptTime"), reason: val("apptReason")
}));
bindForm("recordForm", "/api/records", () => ({
  patient_id: val("recPatient"), doctor_id: val("recDoctor"),
  diagnosis: val("recDiagnosis"), prescription: val("recPrescription"), notes: val("recNotes")
}));
bindForm("invoiceForm", "/api/invoices", () => ({
  patient_id: val("invPatient"), description: val("invDesc"),
  amount: val("invAmount"), status: val("invStatus")
}));

bindForm("labForm", "/api/lab-reports", () => ({
  patient_id: val("labPatient"), test_name: val("labTest"),
  result: val("labResult"), status: val("labStatus")
}));
bindForm("medicineForm", "/api/medicines", () => ({
  name: val("medName"), stock: val("medStock"), reorder_level: val("medReorder")
}));
document.getElementById("globalSearch").addEventListener("input", (event) => {
  showView("patients");
  document.getElementById("patientSearch").value = event.target.value;
  renderPatients();
});

// ---------- AI Assistant ----------
document.querySelectorAll("[data-symptom]").forEach(b =>
  b.addEventListener("click", () =>
    document.getElementById("aiSymptoms").value = b.dataset.symptom));
document.getElementById("aiForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    symptoms: val("aiSymptoms"), age: val("aiAge"), temperature: val("aiTemp"),
    spo2: val("aiSpo2"), systolic: val("aiBp"), sugar: val("aiSugar"),
    weight: val("aiWeight"), height: val("aiHeight")
  };
  try {
    const r = await api("POST", "/api/ai/analyze", payload);
    document.getElementById("aiResult").innerHTML = `
      <div class="risk-box">
        <div><div class="risk-score">${r.risk_score}</div>
          <div class="meta">Health Risk Score / 100</div></div>
        <div><span class="badge ${r.risk_level}">${r.risk_level} Risk</span>
          <div class="meta" style="margin-top:10px">
            Recommended specialist: <strong>${esc(r.recommended_specialist)}</strong>
            ${r.bmi ? "<br>BMI: <strong>" + r.bmi + "</strong>" : ""}
            ${r.flags.length ? "<br>⚠️ " + r.flags.map(esc).join("<br>⚠️ ") : ""}
          </div></div>
      </div>
      <div class="detail-card green"><h3>🧠 AI Assessment Details</h3>
        <p><strong>Care Timeline:</strong> ${esc(r.care_timeline)}</p>
        ${r.flags.length ? `<p style="margin-top:8px"><strong>Risk Factors:</strong> ${r.flags.map(esc).join("; ")}</p>` : ""}
        <p style="margin-top:8px"><strong>Assessment Confidence:</strong>
          ${r.matches.length ? r.matches[0].confidence + "%" : "Low - more details needed"}</p></div>
      <div class="detail-card blue"><h3>👨‍⚕️ Specialist Recommendations</h3>
        <ul><li><strong>${esc(r.recommended_specialist)}</strong> - recommended based on your symptoms</li></ul>
        <div class="quick" style="margin-top:12px">
          <button onclick="showView('appointments')">📅 Book Appointment</button>
          <button onclick="showMessage('Nurse hotline: 1800-123-4567 (demo number)', 'success')">📞 Call Nurse Hotline</button>
          <button onclick="document.getElementById('selfCare').scrollIntoView({behavior:'smooth'})">📖 View Self-Care Guide</button>
        </div></div>
      <div class="detail-card amber"><h3>🚩 Red Flags to Watch</h3>
        <ul>${r.red_flags.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div>
      <div class="detail-card purple" id="selfCare"><h3>💜 Lifestyle & Self-Care Recommendations</h3>
        <ul>${r.lifestyle.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div>
      ${r.matches.length ? r.matches.map(m => `
        <div class="match-card">
          <div class="row" style="padding:0;border:none">
            <div class="title">${esc(m.condition)}</div>
            <span class="badge ${m.urgency}">${m.urgency}</span></div>
          <div class="meta">Matched symptoms: ${m.matched.map(esc).join(", ")} ·
            Specialist: <strong>${esc(m.specialist)}</strong> · Confidence ${m.confidence}%</div>
          <div class="conf-track"><div class="conf-fill" style="width:${m.confidence}%"></div></div>
          <div>${esc(m.advice)}</div>
        </div>`).join("")
        : '<p class="empty">No specific condition matched. Please consult a General Physician.</p>'}
      <div class="disclaimer">⚕️ ${esc(r.disclaimer)}</div>`;
  } catch (e) { showMessage(e.message, "error"); }
});

document.getElementById("apptDate").value = new Date().toISOString().slice(0, 10);
loadData();

function demoAi(input) {
  const text = (input.symptoms || "").toLowerCase();
  const emergency = text.includes("chest pain") || text.includes("breath");
  const fever = text.includes("fever") || text.includes("cough");
  return {
    matches: [{ condition: emergency ? "Possible cardiac issue" :
        fever ? "Possible viral / bacterial infection" : "General health concern",
      matched: [input.symptoms || "symptoms"], confidence: emergency ? 85 : 70,
      urgency: emergency ? "Emergency" : fever ? "Moderate" : "Low",
      advice: emergency ? "Go to the nearest emergency department immediately." :
        "Rest, drink water, and consult a doctor if symptoms continue.",
      specialist: emergency ? "Cardiologist" : "General Physician" }],
    risk_score: emergency ? 92 : fever ? 35 : 20,
    risk_level: emergency ? "Critical" : fever ? "Moderate" : "Low",
    bmi: null, flags: emergency ? ["Chest pain / breathing difficulty reported"] : [],
    recommended_specialist: emergency ? "Cardiologist" : "General Physician",
    care_timeline: emergency ? "Seek emergency care immediately." :
      "Consult a doctor within 24 hours if symptoms continue.",
    red_flags: ["Sudden severe chest pain", "Shortness of breath", "Fainting or confusion",
      "Persistent high fever", "Sudden vision changes"],
    lifestyle: ["Drink enough water and rest", "Eat light, balanced meals",
      "Sleep 7-8 hours", "Light walking if comfortable"],
    disclaimer: "Demo AI assessment for learning only - not a medical diagnosis."
  };
}

// ---------- Login page (no registration) ----------
const loginOverlay = document.getElementById("loginOverlay");
if (sessionStorage.getItem("medicore_logged_in") === "yes") {
  loginOverlay.classList.add("hidden");
}
document.getElementById("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const user = document.getElementById("loginUser").value.trim();
  const pass = document.getElementById("loginPass").value;
  if (user === "admin" && pass === "medicore123") {
    sessionStorage.setItem("medicore_logged_in", "yes");
    loginOverlay.classList.add("hidden");
    showMessage("Welcome back, Hrishikesh! 👋", "success");
  } else {
    document.getElementById("loginError").hidden = false;
  }
});
document.getElementById("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem("medicore_logged_in");
  loginOverlay.classList.remove("hidden");
});

// ---------- Dark mode ----------
const darkToggle = document.getElementById("darkToggle");
function applyDark(on) {
  document.body.classList.toggle("dark", on);
  darkToggle.textContent = on ? "☀️" : "🌙";
  localStorage.setItem("medicore_dark", on ? "yes" : "no");
}
applyDark(localStorage.getItem("medicore_dark") === "yes");
darkToggle.addEventListener("click", () =>
  applyDark(!document.body.classList.contains("dark")));

// ---------- Bell notifications dropdown ----------
const bellDropdown = document.getElementById("bellDropdown");
document.getElementById("bellBtn").addEventListener("click", (event) => {
  event.stopPropagation();
  bellDropdown.hidden = !bellDropdown.hidden;
});
document.addEventListener("click", (event) => {
  if (!bellDropdown.contains(event.target)) bellDropdown.hidden = true;
});
