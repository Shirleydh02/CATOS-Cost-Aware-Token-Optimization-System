/* ═══════════════════════════════════════════════════════
   CATOS Dashboard — Application Logic
   ═══════════════════════════════════════════════════════ */

const API_BASE = "http://localhost:8000";

// ── State ──
let authToken = localStorage.getItem("catos_token") || null;
let currentUser = null;

// ── DOM refs ──
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const loginOverlay = $("#login-overlay");
const appEl = $("#app");
const loginForm = $("#login-form");
const loginError = $("#login-error");
const registerOverlay = $("#register-overlay");
const registerForm = $("#register-form");
const registerError = $("#register-error");
const successModal = $("#success-modal");
const displayApiKey = $("#display-api-key");
const copyApiKeyBtn = $("#copy-api-key-btn");
const closeSuccessModalBtn = $("#close-success-modal");
const sidebarEl = $("#sidebar");

// ═══════════════════════════════════════════════════════
//  TOAST NOTIFICATIONS
// ═══════════════════════════════════════════════════════
function toast(message, type = "info") {
    const container = $("#toast-container");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
        el.style.animation = "toastOut .3s var(--ease) forwards";
        el.addEventListener("animationend", () => el.remove());
    }, 3500);
}

// ═══════════════════════════════════════════════════════
//  API HELPERS
// ═══════════════════════════════════════════════════════
async function api(method, path, body = null, params = null) {
    const url = new URL(`${API_BASE}${path}`);
    if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

    const headers = { "Content-Type": "application/json" };
    if (authToken) headers["Authorization"] = `Bearer ${authToken}`;

    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(url, opts);

    // Update API indicator
    const indicator = $("#api-indicator");
    if (res.ok) {
        indicator.classList.remove("offline");
    }

    if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: res.statusText }));
        throw new Error(err.detail || JSON.stringify(err));
    }
    return res.json();
}

function validateFields(data) {
    // Clear previous errors
    $$(".input-error").forEach(el => el.classList.remove("input-error"));

    if (data.username && data.username.length < 3) {
        $("#reg-username")?.classList.add("input-error");
        return "Username must be at least 3 characters";
    }
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        $("#reg-email")?.classList.add("input-error");
        $("#cu-email")?.classList.add("input-error"); // Admin form too
        return "Invalid email address";
    }
    // Relaxed phone regex: allowance for spaces, hyphens, and parentheses
    if (data.phone_number && !/^\+?[\d\s\-()]{9,18}$/.test(data.phone_number)) {
        $("#reg-phone")?.classList.add("input-error");
        $("#cu-phone")?.classList.add("input-error");
        return "Invalid phone number format";
    }
    return null;
}

function setBtnLoading(btn, isLoading, originalText) {
    btn.disabled = isLoading;
    btn.innerHTML = isLoading ? '<span class="spinner"></span> Signing in...' : originalText;
    if (type === "register") btn.innerHTML = isLoading ? '<span class="spinner"></span> Creating Account...' : originalText;
}

async function handleAuthError(el, errorBox, message) {
    errorBox.textContent = message;
    el.classList.remove("shake");
    void el.offsetWidth; // Force reflow
    el.classList.add("shake");
}

// Clear error state on input
document.addEventListener("input", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        e.target.classList.remove("input-error");
    }
});

// ═══════════════════════════════════════════════════════
//  AUTH
// ═══════════════════════════════════════════════════════
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button");
    const originalText = btn.textContent;
    loginError.textContent = "";
    
    const username = $("#login-username").value.trim();
    const apiKey = $("#login-apikey").value.trim();

    if (!username || !apiKey) {
        handleAuthError($("#login-card"), loginError, "Please fill in all fields");
        return;
    }

    try {
        btn.disabled = true;
        btn.textContent = "Signing in...";
        const data = await api("POST", "/auth/login", null, { username, api_key: apiKey });
        authToken = data.access_token;
        localStorage.setItem("catos_token", authToken);
        await enterApp();
    } catch (err) {
        handleAuthError($("#login-card"), loginError, err.message);
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
});

// Registration logic
$("#show-register")?.addEventListener("click", (e) => {
    e.preventDefault();
    loginOverlay.classList.add("hidden");
    registerOverlay.classList.remove("hidden");
});

$("#show-login")?.addEventListener("click", (e) => {
    e.preventDefault();
    registerOverlay.classList.add("hidden");
    loginOverlay.classList.remove("hidden");
});

registerForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button");
    const originalText = btn.textContent;
    registerError.textContent = "";

    const userIn = {
        username: $("#reg-username").value.trim(),
        email: $("#reg-email").value.trim(),
        phone_number: $("#reg-phone").value.trim(),
        api_key: $("#reg-apikey").value.trim() || null,
        role: "client"
    };

    const valErr = validateFields(userIn);
    if (valErr) {
        handleAuthError($("#register-card"), registerError, valErr);
        return;
    }

    try {
        btn.disabled = true;
        btn.textContent = "Creating Account...";
        const data = await api("POST", "/auth/register", userIn);
        
        // Populate and show the Success Modal
        displayApiKey.textContent = data.api_key;
        successModal.classList.remove("hidden");
        registerOverlay.classList.add("hidden");
        
        registerForm.reset();
    } catch (err) {
        handleAuthError($("#register-card"), registerError, err.message);
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
});

// Success Modal Handlers
copyApiKeyBtn?.addEventListener("click", () => {
    const key = displayApiKey.textContent;
    navigator.clipboard.writeText(key).then(() => {
        const originalText = copyApiKeyBtn.innerHTML;
        copyApiKeyBtn.innerHTML = "<span>✅ Copied!</span>";
        setTimeout(() => { copyApiKeyBtn.innerHTML = originalText; }, 2000);
        toast("API Key copied to clipboard", "success");
    });
});

closeSuccessModalBtn?.addEventListener("click", () => {
    successModal.classList.add("hidden");
    loginOverlay.classList.remove("hidden");
});

$("#logout-btn").addEventListener("click", () => {
    authToken = null;
    currentUser = null;
    localStorage.removeItem("catos_token");
    appEl.classList.add("hidden");
    loginOverlay.classList.remove("hidden");
    loginForm.reset();
    loginError.textContent = "";
});

async function enterApp() {
    try {
        currentUser = await api("GET", "/users/me");
    } catch {
        // Token might be expired
        authToken = null;
        localStorage.removeItem("catos_token");
        loginOverlay.classList.remove("hidden");
        loginError.textContent = "Session expired. Please sign in again.";
        return;
    }

    // Set user badge
    $("#user-name").textContent = currentUser.username;
    $("#user-role").textContent = currentUser.role;
    $("#user-avatar").textContent = currentUser.username.charAt(0).toUpperCase();

    loginOverlay.classList.add("hidden");
    appEl.classList.remove("hidden");

    // Apply role-based visibility
    applyRoleAccess();

    // Load dashboard data
    navigateTo("dashboard");
}

// ═══════════════════════════════════════════════════════
//  ROLE-BASED ACCESS
// ═══════════════════════════════════════════════════════
function isAdmin() {
    return currentUser && currentUser.role === "admin";
}

function applyRoleAccess() {
    const adminOnlyNavIds = ["nav-users", "nav-scheduler"];
    const adminOnlyQuickActions = ["qa-new-user", "qa-process"];

    // Sidebar nav items
    adminOnlyNavIds.forEach((id) => {
        const el = $("#" + id);
        if (el) el.classList.toggle("hidden", !isAdmin());
    });

    // Quick action buttons on dashboard
    adminOnlyQuickActions.forEach((id) => {
        const el = $("#" + id);
        if (el) el.classList.toggle("hidden", !isAdmin());
    });

    // Config: hide the update form card for clients, show read-only note
    const configUpdateCard = $("#config-update-card");
    if (configUpdateCard) configUpdateCard.classList.toggle("hidden", !isAdmin());

    // Users section: hide "New User" button for clients
    const createUserBtn = $("#toggle-create-user-btn");
    if (createUserBtn) createUserBtn.classList.toggle("hidden", !isAdmin());

    // Requests section: relabel for clients
    const reqHeader = $("#section-requests .section-header h3");
    if (reqHeader) reqHeader.textContent = isAdmin() ? "All Requests" : "My Requests";
}

// ═══════════════════════════════════════════════════════
//  NAVIGATION
// ═══════════════════════════════════════════════════════
const sectionTitles = {
    dashboard: "Dashboard",
    users: "User Management",
    requests: "Requests",
    scheduler: "Scheduler",
    config: "System Configuration",
    reports: "Analytics & Reports",
};

function navigateTo(section) {
    // Guard: prevent clients from reaching admin-only sections
    const adminOnlySections = ["users", "scheduler", "reports"];
    if (!isAdmin() && adminOnlySections.includes(section)) {
        toast("Access denied — admin only", "error");
        section = "dashboard";
    }

    // Update nav
    $$(".nav-item").forEach((btn) => btn.classList.remove("active"));
    const navBtn = $(`[data-section="${section}"]`);
    if (navBtn) navBtn.classList.add("active");

    // Update sections
    $$(".section").forEach((s) => s.classList.remove("active"));
    const sectionEl = $(`#section-${section}`);
    if (sectionEl) {
        sectionEl.classList.remove("active");
        // Force reflow for animation
        void sectionEl.offsetWidth;
        sectionEl.classList.add("active");
    }

    // Update title
    $("#page-title").textContent = sectionTitles[section] || section;

    // Close mobile sidebar
    sidebarEl.classList.remove("open");

    // Load data
    if (section === "dashboard") loadDashboard();
    if (section === "users") loadUsers();
    if (section === "requests") loadRequests();
    if (section === "config") loadConfig();
    if (section === "reports") loadReports();
}

$$(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.section));
});

// Sidebar toggle (mobile)
$("#sidebar-toggle").addEventListener("click", () => {
    sidebarEl.classList.toggle("open");
});

// ═══════════════════════════════════════════════════════
//  DASHBOARD
// ═══════════════════════════════════════════════════════
async function loadDashboard() {
    try {
        const requests = await api("GET", "/requests/");

        // Admin sees global stats; client sees only their own
        const myRequests = isAdmin()
            ? requests
            : requests.filter((r) => r.user_id === currentUser.id);

        // Stats — show/hide the "Total Users" card for admin only
        const statUsersCard = $("#stat-users");
        if (statUsersCard) statUsersCard.classList.toggle("hidden", !isAdmin());
        if (isAdmin()) {
            try {
                const users = await api("GET", "/users/");
                $("#stat-users-count").textContent = users.length;
            } catch { /* non-critical */ }
        }

        $("#stat-requests-count").textContent = myRequests.length;
        $("#stat-pending-count").textContent = myRequests.filter((r) => r.status === "pending").length;
        $("#stat-completed-count").textContent = myRequests.filter((r) => r.status === "completed").length;

        // Update stat labels for clients
        const reqLabel = $("#stat-requests-total .stat-label");
        if (reqLabel) reqLabel.textContent = isAdmin() ? "Total Requests" : "My Requests";

        // Recent requests (last 5)
        const recent = myRequests.slice(-5).reverse();
        const recentEl = $("#dashboard-recent-requests");
        if (recent.length === 0) {
            recentEl.innerHTML = '<div class="empty-state">No requests yet.</div>';
        } else {
            recentEl.innerHTML = `<ul class="recent-list">${recent
                .map(
                    (r) => `
                <li class="recent-item">
                    <span class="recent-item-id">#${r.id}</span>
                    <span class="recent-item-prompt">${escHtml(r.prompt)}</span>
                    <span class="badge badge-${r.status}">${r.status}</span>
                </li>`
                )
                .join("")}</ul>`;
        }
    } catch (err) {
        toast("Failed to load dashboard: " + err.message, "error");
    }
}

// ═══════════════════════════════════════════════════════
//  USERS
// ═══════════════════════════════════════════════════════
async function loadUsers() {
    try {
        const users = await api("GET", "/users/");
        const tbody = $("#users-tbody");
        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" class="empty-state">No users found.</td></tr>';
        } else {
            tbody.innerHTML = users
                .map(
                    (u) => `
                <tr>
                    <td>${u.id}</td>
                    <td style="color: var(--text-primary); font-weight: 600;">${escHtml(u.username)}</td>
                    <td><span class="badge badge-${u.role}">${u.role}</span></td>
                </tr>`
                )
                .join("");
        }
    } catch (err) {
        toast("Failed to load users: " + err.message, "error");
    }
}

// Toggle create user card
$("#toggle-create-user-btn").addEventListener("click", () => {
    $("#create-user-card").classList.toggle("hidden");
});

// Create user
$("#create-user-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
        const userIn = {
            username: $("#cu-username").value.trim(),
            email: $("#cu-email").value.trim(),
            phone_number: $("#cu-phone").value.trim(),
            api_key: $("#cu-apikey").value.trim(),
            role: $("#cu-role").value,
        };

        const valErr = validateFields(userIn);
        if (valErr) {
            toast(valErr, "error");
            return;
        }

        await api("POST", "/users/", userIn);
        toast("User created successfully!", "success");
        $("#create-user-form").reset();
        $("#create-user-card").classList.add("hidden");
        loadUsers();
    } catch (err) {
        toast("Failed to create user: " + err.message, "error");
    }
});

// ═══════════════════════════════════════════════════════
//  REQUESTS
// ═══════════════════════════════════════════════════════
async function loadRequests() {
    try {
        const allRequests = await api("GET", "/requests/");

        // Clients only see their own requests; admins see everything
        const requests = isAdmin()
            ? allRequests
            : allRequests.filter((r) => r.user_id === currentUser.id);

        const tbody = $("#requests-tbody");
        if (requests.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No requests found.</td></tr>';
        } else {
            tbody.innerHTML = requests
                .map(
                    (r) => `
                <tr>
                    <td>${r.id}</td>
                    <td>${r.user_id}</td>
                    <td title="${escHtml(r.prompt)}" style="color: var(--text-primary);">${escHtml(truncate(r.prompt, 50))}</td>
                    <td><span class="badge badge-priority-${r.priority}">${priorityLabel(r.priority)}</span></td>
                    <td><span class="badge badge-${r.status}">${r.status}</span></td>
                    <td style="font-size: .82rem;">${escHtml(r.scheduling_decision || "—")}</td>
                </tr>`
                )
                .join("");
        }
    } catch (err) {
        toast("Failed to load requests: " + err.message, "error");
    }
}

// Toggle create request card
$("#toggle-create-request-btn").addEventListener("click", () => {
    $("#create-request-card").classList.toggle("hidden");
});

// Create request
$("#create-request-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
        await api("POST", "/requests/", {
            prompt: $("#cr-prompt").value.trim(),
        });
        toast("Request submitted successfully!", "success");
        $("#create-request-form").reset();
        $("#create-request-card").classList.add("hidden");
        loadRequests();
    } catch (err) {
        toast("Failed to submit request: " + err.message, "error");
    }
});

// ═══════════════════════════════════════════════════════
//  SCHEDULER
// ═══════════════════════════════════════════════════════
$("#fetch-next-btn").addEventListener("click", async () => {
    try {
        const req = await api("GET", "/scheduler/next");
        const body = $("#next-request-body");
        if (!req || req.message) {
            body.innerHTML = '<div class="empty-state">No pending requests in the queue.</div>';
        } else {
            body.innerHTML = `
                <div class="next-req-detail">
                    <div class="next-req-item"><label>ID</label><span>#${req.id}</span></div>
                    <div class="next-req-item"><label>User ID</label><span>${req.user_id}</span></div>
                    <div class="next-req-item"><label>Priority</label><span class="badge badge-priority-${req.priority}">${priorityLabel(req.priority)}</span></div>
                    <div class="next-req-item"><label>Status</label><span class="badge badge-${req.status}">${req.status}</span></div>
                    <div class="next-req-item full-width"><label>Prompt</label><span style="color: var(--text-primary);">${escHtml(req.prompt)}</span></div>
                    <div class="next-req-item full-width"><label>Decision</label><span>${escHtml(req.scheduling_decision || "—")}</span></div>
                </div>`;
            // Auto-fill process field
            $("#process-id").value = req.id;
        }
        toast("Fetched next request", "info");
    } catch (err) {
        toast("Failed to fetch: " + err.message, "error");
    }
});

// Process
$("#process-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = $("#process-id").value;
    const resultEl = $("#process-result");
    try {
        const result = await api("POST", `/scheduler/process/${id}`);
        resultEl.classList.remove("hidden", "error");
        resultEl.innerHTML = `<strong>${result.message}</strong><br>Request #${result.request_id} → <span class="badge badge-${result.status}">${result.status}</span>`;
        toast("Request processed!", "success");
    } catch (err) {
        resultEl.classList.remove("hidden");
        resultEl.classList.add("error");
        resultEl.textContent = err.message;
        toast("Processing failed: " + err.message, "error");
    }
});

// ═══════════════════════════════════════════════════════
//  CONFIG
// ═══════════════════════════════════════════════════════
async function loadConfig() {
    try {
        const config = await api("GET", "/config/");
        renderConfig(config);
    } catch (err) {
        const emptyMsg = isAdmin()
            ? "No configuration found. Create one using the form."
            : "No configuration set yet. Contact an admin.";
        $("#current-config-body").innerHTML = `<div class="empty-state">${emptyMsg}</div>`;
    }
}

function renderConfig(config) {
    const body = $("#current-config-body");
    body.innerHTML = `
        <div class="config-detail">
            <div class="config-item">
                <span class="config-item-label">Token Price</span>
                <span class="config-item-value">${config.token_price}</span>
            </div>
            <div class="config-item">
                <span class="config-item-label">Max Request Cost</span>
                <span class="config-item-value">${config.max_request_cost}</span>
            </div>
            <div class="config-item">
                <span class="config-item-label">Max Concurrent</span>
                <span class="config-item-value">${config.max_concurrent_requests}</span>
            </div>
            <div class="config-item">
                <span class="config-item-label">Last Updated</span>
                <span class="config-item-value" style="font-size:.88rem">${config.updated_at || "—"}</span>
            </div>
        </div>`;

    // Pre-fill update form
    $("#cfg-token-price").value = config.token_price;
    $("#cfg-max-cost").value = config.max_request_cost;
    $("#cfg-max-conc").value = config.max_concurrent_requests;
}

$("#refresh-config-btn").addEventListener("click", () => loadConfig());

// Update config
$("#update-config-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const resultEl = $("#config-update-result");
    try {
        const config = await api("POST", "/config/", {
            token_price: parseFloat($("#cfg-token-price").value),
            max_request_cost: parseFloat($("#cfg-max-cost").value),
            max_concurrent_requests: parseInt($("#cfg-max-conc").value),
        });
        resultEl.classList.remove("hidden", "error");
        resultEl.textContent = "Configuration updated successfully!";
        toast("Config saved!", "success");
        loadConfig();
    } catch (err) {
        resultEl.classList.remove("hidden");
        resultEl.classList.add("error");
        resultEl.textContent = err.message;
        toast("Failed to update config: " + err.message, "error");
    }
});

// ═══════════════════════════════════════════════════════
//  REPORTS & ANALYTICS
// ═══════════════════════════════════════════════════════
let charts = {};

async function loadReports() {
    if (!isAdmin()) return;
    try {
        const summary = await api("GET", "/analytics/summary");
        const usage = await api("GET", "/analytics/user-usage");

        renderStatusChart(summary.status);
        renderPriorityChart(summary.priority);
        renderUserUsageTable(usage);
        toast("Reports updated", "success");
    } catch (err) {
        toast("Failed to load reports: " + err.message, "error");
    }
}

function renderStatusChart(data) {
    const ctx = $("#status-chart");
    if (!ctx) return;
    if (charts.status) charts.status.destroy();

    const labels = Object.keys(data);
    const values = Object.values(data);

    charts.status = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data: values,
                backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444'],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: '#94a3b8', font: { family: 'Inter' } } }
            }
        }
    });
}

function renderPriorityChart(data) {
    const ctx = $("#priority-chart");
    if (!ctx) return;
    if (charts.priority) charts.priority.destroy();

    const labels = Object.keys(data);
    const values = Object.values(data);

    charts.priority = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Requests',
                data: values,
                backgroundColor: '#8b5cf6',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function renderUserUsageTable(data) {
    const tbody = $("#user-usage-tbody");
    if (!tbody) return;

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-state">No usage data found.</td></tr>';
        return;
    }

    tbody.innerHTML = data.map(u => `
        <tr>
            <td style="font-weight:600; color:var(--text-primary)">${escHtml(u.username)}</td>
            <td>${u.requests}</td>
            <td>
                <div style="font-size:0.85rem">In: ${u.input_tokens}</div>
                <div style="font-size:0.85rem">Out: ${u.output_tokens}</div>
            </td>
            <td style="font-family: monospace; color: var(--accent-primary)">$${u.total_cost.toFixed(4)}</td>
        </tr>
    `).join("");
}

$("#refresh-reports-btn")?.addEventListener("click", () => loadReports());

// ═══════════════════════════════════════════════════════
//  UTILITIES
// ═══════════════════════════════════════════════════════
function escHtml(str) {
    const el = document.createElement("span");
    el.textContent = str;
    return el.innerHTML;
}

function truncate(str, len) {
    if (!str) return "";
    return str.length > len ? str.slice(0, len) + "…" : str;
}

function priorityLabel(p) {
    if (p === 3) return "High";
    if (p === 2) return "Medium";
    return "Low";
}

// ═══════════════════════════════════════════════════════
//  API HEALTH CHECK
// ═══════════════════════════════════════════════════════
async function checkApiHealth() {
    const indicator = $("#api-indicator");
    try {
        const res = await fetch(`${API_BASE}/`);
        if (res.ok) {
            indicator.classList.remove("offline");
        } else {
            indicator.classList.add("offline");
        }
    } catch {
        indicator.classList.add("offline");
    }
}

// ═══════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════
(async function init() {
    checkApiHealth();
    setInterval(checkApiHealth, 30000);

    if (authToken) {
        await enterApp();
    }
})();
