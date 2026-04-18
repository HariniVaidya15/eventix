/* ================= CONFIG ================= */
const API_BASE = "http://localhost:8080/api";

/* ================= AUTH ================= */
const role = localStorage.getItem("role")?.toLowerCase();
const path = window.location.pathname;

if (!role && !path.includes("login") && !path.includes("register")) {
  window.location.href = "login.html";
}

if (path.includes("organizer") && role !== "organizer") {
  window.location.href = "login.html";
}

if (path.includes("user") && role !== "user") {
  window.location.href = "login.html";
}

/* ================= USER INFO ================= */
function initUser() {
  const user = localStorage.getItem("currentUser");

  const usernameEl = document.getElementById("usernameDisplay");
  const profileEl = document.getElementById("profileInfo");
  const greetingEl = document.getElementById("greetingText");

  if (usernameEl) usernameEl.textContent = user || "Guest";
  if (profileEl) profileEl.textContent = user ? `Logged in as ${user}` : "";
  if (greetingEl) greetingEl.textContent = user ? `Hello 👋 ${user}` : "Hello 👋";
}

/* ================= API ================= */
async function getEvents() {
  try {
    const res = await fetch(`${API_BASE}/events`);
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    return [];
  }
}

async function getUserBookings() {
  const user = localStorage.getItem("currentUser");
  if (!user) return [];

  try {
    const res = await fetch(`${API_BASE}/bookings/user/${user}`);
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

/* ================= RENDER EVENTS ================= */
async function renderEvents(events) {
  const container = document.getElementById("discoverList");
  if (!container) return;

  container.innerHTML = "";

  if (!events.length) {
    container.innerHTML = "<p>No events found</p>";
    return;
  }

  const bookings = await getUserBookings();
  const currentUser = localStorage.getItem("currentUser");

  events.forEach(ev => {
    const booking = bookings.find(
      b => Number(b.eventId) === Number(ev.id)
    );

    const button = booking
      ? `
        <div style="display:flex; gap:8px; margin-top:10px;">
          <button class="registered-btn">✅ Registered</button>
          <button class="cancel-btn" onclick="cancelBooking(${booking.id})">
            Cancel
          </button>
        </div>
      `
      : `
        <button class="register-btn" onclick="openBooking(${ev.id})">
          Register
        </button>
      `;

    container.innerHTML += `
      <div class="event-card">
        <h3>${ev.title}</h3>
        <p>📅 ${ev.date} | 📍 ${ev.location}</p>
        <p>🎟 ${ev.tickets}</p>
        <p>💰 ₹${ev.price}</p>
        ${button}
      </div>
    `;
  });
}

/* ================= INIT ================= */
async function init() {
  initUser();

  const events = await getEvents();

  const totalEventsEl = document.getElementById("totalEvents");
  const upcomingEventsEl = document.getElementById("upcomingEvents");

  if (totalEventsEl) totalEventsEl.textContent = events.length;

  const today = new Date();
  today.setHours(0,0,0,0);

  const upcoming = events.filter(ev => new Date(ev.date) >= today).length;

  if (upcomingEventsEl) upcomingEventsEl.textContent = upcoming;

  await renderEvents(events);
  await loadUserRegistrations();
  await updateRegisteredCount();
}

/* ================= BOOKING ================= */
let selectedEvent = null;

async function openBooking(id) {
  const events = await getEvents();
  selectedEvent = events.find(e => e.id === id);

  if (!selectedEvent) return;

  document.getElementById("eventName").textContent = selectedEvent.title;
  document.getElementById("ticketPrice").textContent = selectedEvent.price;

  updateTotal();

  document.getElementById("bookingModal").style.display = "flex";
}

function closeBooking() {
  document.getElementById("bookingModal").style.display = "none";
  selectedEvent = null;
}

function updateTotal() {
  if (!selectedEvent) return;

  const qty = Number(document.getElementById("quantity").value || 1);
  const price = Number(selectedEvent.price) || 0;

  document.getElementById("totalPrice").textContent = qty * price;
}

/* ================= PAY ================= */
async function payNow() {
  if (!selectedEvent) return;

  const qty = Number(document.getElementById("quantity").value || 1);
  const price = Number(selectedEvent.price) || 0;

  const booking = {
    eventId: selectedEvent.id,
    eventName: selectedEvent.title,
    userName: localStorage.getItem("currentUser"),
    organizer: selectedEvent.organizer,
    quantity: qty,
    totalPrice: qty * price,
    paymentStatus: price === 0 ? "Registered" : "Paid",
    date: new Date().toLocaleDateString()
  };

  try {
    const res = await fetch(`${API_BASE}/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(booking)
    });

    if (!res.ok) {
      alert("Booking failed");
      return;
    }

    alert("🎉 Booking Confirmed!");
    closeBooking();
    init();

  } catch (err) {
    console.error(err);
  }
}

/* ================= CANCEL ================= */
async function cancelBooking(id) {
  if (!confirm("Cancel booking?")) return;

  try {
    const res = await fetch(`${API_BASE}/bookings/${id}`, {
      method: "DELETE"
    });

    if (!res.ok) {
      alert("Cancel failed");
      return;
    }

    alert("Cancelled ❌");
    init();

  } catch (err) {
    console.error(err);
  }
}

/* ================= REGISTRATIONS ================= */
async function loadUserRegistrations() {
  const box = document.getElementById("registrationBox");
  if (!box) return;

  const bookings = await getUserBookings();

  box.innerHTML = "";

  if (!bookings.length) {
    box.innerHTML = "<p>No registrations yet</p>";
    return;
  }

  bookings.forEach(b => {
    box.innerHTML += `
      <div class="event-card">
        <h3>${b.eventName}</h3>
        <p>🎟 ${b.quantity}</p>
        <p>💰 ₹${b.totalPrice}</p>
        <p style="color:green">${b.paymentStatus}</p>
      </div>
    `;
  });
}

/* ================= COUNT ================= */
async function updateRegisteredCount() {
  const el = document.getElementById("registeredEvents");
  if (!el) return;

  const bookings = await getUserBookings();
  el.textContent = bookings.length;
}

/* ================= SEARCH ================= */
const searchInput = document.getElementById("searchInput");

if (searchInput) {
  searchInput.addEventListener("input", async function () {
    const val = this.value.toLowerCase();
    const events = await getEvents();

    const filtered = events.filter(ev =>
      ev.title.toLowerCase().includes(val) ||
      ev.location.toLowerCase().includes(val)
    );

    renderEvents(filtered);
  });
}

/* ================= START ================= */
window.addEventListener("load", init);
