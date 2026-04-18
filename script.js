window.addEventListener("load", () => {
  const role = localStorage.getItem("role");
  const path = window.location.pathname;

  console.log("Auth check:", role, path);

  // allow landing page, login, register
  if (!role) {
    const isLanding = path === "/" || path.endsWith("index.html") || path === "";
    const isAuthPage = path.includes("login") || path.includes("register");

    if (!isLanding && !isAuthPage) {
      window.location.href = "login.html";
    }
    return;
  }

  // role protection
  if (path.includes("organizer") && role !== "organizer") {
    window.location.href = "login.html";
  }

  if (path.includes("user") && role !== "user") {
    window.location.href = "login.html";
  }
});



/* ================= CONFIG ================= */
const API_BASE = "http://localhost:8080/api";
let allEvents = [];
let chartInstance = null;

/* ================= HELPERS ================= */
const $ = (id) => document.getElementById(id);

/* ================= INIT ================= */
window.addEventListener("load", async () => {
  initUser();
  await loadEvents();
  await updateStats();
});

/* ================= USER ================= */
function initUser() {
  const user = localStorage.getItem("currentUser");

  if ($("usernameDisplay")) {
    $("usernameDisplay").textContent = user || "Organizer";
  }

  if ($("pageTitle")) {
    $("pageTitle").textContent = user
      ? `Hello 👋 ${user}`
      : "Hello 👋";
  }
}

/* ================= LOGOUT ================= */
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}

/* ================= SECTIONS ================= */
function showSection(section) {
  $("overviewSection").style.display = "none";
  $("myEventsSection").style.display = "none";

  if (section === "overview") {
    $("overviewSection").style.display = "block";
  }

  if (section === "myevents") {
    $("myEventsSection").style.display = "block";
    loadEvents();
  }
}

/* ================= MODAL ================= */
function openCreateEvent() {
  $("createEventModal").style.display = "flex";
}

function closeModal() {
  $("createEventModal").style.display = "none";
}

/* ================= LOAD EVENTS ================= */
async function loadEvents() {
  const user = localStorage.getItem("currentUser");

  if (!user) {
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/events/organizer/${user}`);

    if (!res.ok) throw new Error("Failed to fetch events");

    const events = await res.json();

    allEvents = events;
    renderEvents(events);

  } catch (err) {
    console.error("Load events error:", err);
  }
}

/* ================= RENDER EVENTS ================= */
function renderEvents(events) {
  const container = document.getElementById("eventsContainer");
  const empty = document.getElementById("emptyState");

  if (!container || !empty) return;

  container.innerHTML = "";

  if (!events || events.length === 0) {
    empty.style.display = "block";
    return;
  }

  empty.style.display = "none";

  events.forEach(ev => {
    container.innerHTML += `
      <tr>
        <td>${ev.title || ""}</td>
        <td>${ev.date || ""}</td>
        <td>${ev.time || ""}</td>
        <td>${ev.location || ""}</td>
        <td>${ev.tickets || 0}</td>
        <td>₹${ev.price || 0}</td>
        <td>
          <button onclick="deleteEvent(${ev.id})" class="delete-btn">
            Delete
          </button>
        </td>
      </tr>
    `;
  });
}


/* ================= CREATE EVENT ================= */

async function handlePublishEvent(e) {
  if (e) e.preventDefault(); // safety

  const user = localStorage.getItem("currentUser");

  if (!user) {
    alert("Session expired. Please login again.");
    window.location.href = "login.html";
    return;
  }

  const btn = document.querySelector(".btn-primary");
  btn.disabled = true;

  try {
    const newEvent = {
      title: document.getElementById("title").value,
      date: document.getElementById("date").value,
      time: document.getElementById("time").value,
      location: document.getElementById("location").value,
      category: document.getElementById("category").value,
      price: Number(document.getElementById("price").value) || 0,
      tickets: Number(document.getElementById("tickets").value) || 0,
      description: document.getElementById("description").value,
      organizer: user
    };

    console.log("Creating event:", newEvent);

    const res = await fetch("http://localhost:8080/api/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newEvent)
    });

    if (!res.ok) {
      alert("Failed to create event");
      btn.disabled = false;
      return;
    }

    alert("✅ Event created!");

    closeModal();
    await loadEvents();
    await updateStats();

  } catch (err) {
    console.error(err);
  }

  btn.disabled = false;
}

/* ================= DELETE ================= */
async function deleteEvent(id) {
  if (!confirm("Delete event?")) return;

  await fetch(`${API_BASE}/events/${id}`, {
    method: "DELETE"
  });

  loadEvents();
  updateStats();
}

/* ================= STATS ================= */
async function updateStats() {
  const user = localStorage.getItem("currentUser");
  const countEl = $("eventCount");

  if (!user || !countEl) return;

  try {
    const res = await fetch(`${API_BASE}/events/organizer/${user}`);
    if (!res.ok) return;
    const events = await res.json();

    countEl.textContent = events.length;

    // Add other stat updates here if they exist
    if ($("bookingCount")) {
      // fetch bookings and update
    }

  } catch (err) {
    console.error("Update stats error:", err);
  }
}
async function loginUser(event) {
  event.preventDefault();

  const data = {
    username: document.getElementById("login-username").value.trim(),
    password: document.getElementById("login-password").value.trim(),
    role: document.getElementById("login-role").value
  };

  try {
    const res = await fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    if (!res.ok) {
      alert("Invalid login details");
      return;
    }

    const user = await res.json();

    console.log("LOGIN RESPONSE:", user);

    // ✅ MUST EXIST
    if (!user.username || !user.role) {
      alert("Invalid server response");
      return;
    }

    // ✅ SAVE CORRECTLY
    localStorage.setItem("currentUser", user.username);
    localStorage.setItem("role", user.role.toLowerCase());

    console.log("Saved in localStorage:",
      localStorage.getItem("currentUser"),
      localStorage.getItem("role")
    );

    // ✅ REDIRECT (DELAY FIX)
    setTimeout(() => {
      if (user.role.toLowerCase() === "organizer") {
        window.location.href = "organizer-dashboard.html";
      } else {
        window.location.href = "user-dashboard.html";
      }
    }, 200);

  } catch (err) {
    console.error("Login error:", err);
    alert("Server error");
  }
}
async function handleRegister(event) {
  event.preventDefault();

  const data = {
    username: document.getElementById("reg-username").value.trim(),
    email: document.getElementById("reg-email").value.trim(),
    password: document.getElementById("reg-password").value.trim(),
    role: document.getElementById("reg-role").value
  };

  try {
    const res = await fetch("http://localhost:8080/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    if (!res.ok) {
      alert("Registration failed");
      return;
    }

    alert("Registered successfully!");
    window.location.href = "login.html";

  } catch (err) {
    console.error(err);
    alert("Server error");
  }
}
