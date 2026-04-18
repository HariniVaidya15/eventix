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



/* ================= LOGOUT ================= */
function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}

/* ================= SECTIONS ================= */
function switchSection(sectionId, element) {
  // Hide all sections
  const sections = ["home", "users", "tasks", "events", "stats"];
  sections.forEach(id => {
    const el = document.getElementById("section-" + id);
    if (el) el.style.display = "none";
  });

  // Show selected section
  const activeSection = document.getElementById("section-" + sectionId);
  if (activeSection) {
    activeSection.style.display = "block";
  }

  // Update active class on nav items
  if (element) {
    const navItems = document.querySelectorAll(".nav-icons .nav-item");
    navItems.forEach(item => item.classList.remove("active"));
    element.classList.add("active");
  }

  // Load events if events section is clicked
  if (sectionId === "events") {
    loadEvents();
  }
}

/* ================= MODAL ================= */
function openModal() {
  const modal = $("eventModal");
  if (modal) modal.style.display = "flex";
}

function closeModal() {
  const modal = $("eventModal");
  if (modal) modal.style.display = "none";
}

/* ================= LOAD EVENTS ================= */
async function loadEvents() {
  const user = localStorage.getItem("currentUser");

  if (!user) {
    return;
  }

  console.log("Bypassing loadEvents API call.");
  // Mock data for demo purposes
  const mockEvents = [
    { id: 1, title: "Tech Conference 2024", date: "2024-12-01", time: "10:00", location: "Mumbai", tickets: 500, price: 1500 },
    { id: 2, title: "Music Festival", date: "2024-12-15", time: "18:00", location: "Pune", tickets: 2000, price: 2500 }
  ];
  
  allEvents = mockEvents;
  renderEvents(mockEvents);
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
      id: Date.now(),
      title: document.getElementById("title").value || "New Event",
      date: document.getElementById("date").value || new Date().toISOString().split('T')[0],
      time: document.getElementById("time").value || "15:00",
      location: document.getElementById("location").value || "TBA",
      category: document.getElementById("category").value || "Events",
      price: Number(document.getElementById("price").value) || 0,
      tickets: Number(document.getElementById("tickets").value) || 0,
      description: document.getElementById("description").value || "",
      organizer: user
    };

    console.log("Bypassing API. Creating event locally:", newEvent);
    allEvents.push(newEvent);

    // Visually add to calendar
    const gridLines = document.querySelector('.grid-lines');
    if (gridLines) {
      const block = document.createElement('div');
      
      // Pick a random color from the theme
      const colors = ["green", "yellow", "pink", "purple"];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      block.className = `event-block ${randomColor}`;
      
      // Simple time to Y-offset logic (Grid starts at 1 PM)
      let [hour, minute] = newEvent.time.split(':').map(Number);
      if (hour < 12) hour += 12; // Force afternoon for demo
      const yOffset = Math.max(5, ((hour - 13) * 80) + (minute || 0));
      const xOffset = Math.floor(Math.random() * 70); // Random day column
      
      block.style.top = `${yOffset}px`;
      block.style.left = `${xOffset}%`;
      block.style.width = '13%';
      
      // Format time to 12h
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      const displayTime = `${displayHour}:${minute.toString().padStart(2, '0')} ${ampm}`;

      block.innerHTML = `
        <div class="ev-title">${newEvent.title}</div>
        <div class="ev-time">${displayTime}</div>
      `;
      gridLines.appendChild(block);
    }

    alert("✅ Event created successfully!");
    closeModal();
    updateStats();

  } catch (err) {
    console.error(err);
  }

  btn.disabled = false;
}

/* ================= DELETE ================= */
async function deleteEvent(id) {
  if (!confirm("Delete event?")) return;

  console.log("Bypassing deleteEvent API call for ID:", id);
  allEvents = allEvents.filter(e => e.id !== id);
  renderEvents(allEvents);
  updateStats();
}

/* ================= STATS ================= */
async function updateStats() {
  const user = localStorage.getItem("currentUser");
  const countEl = $("eventCount");

  if (!user || !countEl) return;

  console.log("Bypassing updateStats API call.");
  countEl.textContent = allEvents.length;
}
async function loginUser(event) {
  event.preventDefault();

  const email = document.getElementById("login-email").value.trim();
  const role = document.getElementById("login-role").value;

  if (!role) {
    alert("Please select a role");
    return;
  }

  // ✅ BYPASS AUTH: Save directly to localStorage
  localStorage.setItem("currentUser", email || "User");
  localStorage.setItem("role", role.toLowerCase());

  console.log("Auth bypassed. Logged in as:", email, "Role:", role);

  // ✅ REDIRECT
  setTimeout(() => {
    const roleLower = role.toLowerCase();
    if (roleLower === "organizer" || roleLower === "admin") {
      window.location.href = "organizer-dashboard.html";
    } else {
      window.location.href = "user-dashboard.html";
    }
  }, 200);
}

/* ================= INIT USER ================= */
function initUser() {
  const user = localStorage.getItem("currentUser");
  const role = localStorage.getItem("role");

  if ($("usernameDisplay")) {
    $("usernameDisplay").textContent = user || "User";
  }

  if ($("pageTitle")) {
    $("pageTitle").textContent = user
      ? `Welcome 👋 ${user}`
      : "Welcome 👋";
  }
  
  if ($("userEmailDisplay")) {
    $("userEmailDisplay").textContent = user || "";
  }
}
async function handleRegister(event) {
  event.preventDefault();

  const email = document.getElementById("reg-email").value.trim();
  const role = document.getElementById("reg-role").value;

  if (!role) {
    alert("Please select a role");
    return;
  }

  alert("✅ Account created (Bypassed)! Redirecting to login...");
  
  // Optional: Auto-login after register
  localStorage.setItem("currentUser", email);
  localStorage.setItem("role", role.toLowerCase());
  
  window.location.href = "login.html";
}
