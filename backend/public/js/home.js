const totalRequests = document.querySelector("#totalRequests");
const pendingRequests = document.querySelector("#pendingRequests");
const approvedRequests = document.querySelector("#approvedRequests");
const activeZones = document.querySelector("#activeZones");
const nextCollections = document.querySelector("#nextCollections");
const upcomingExceptions = document.querySelector("#upcomingExceptions");
const residentDashboard = document.querySelector("#residentDashboard");
const residentDashboardTitle = document.querySelector("#residentDashboardTitle");
const residentPendingCount = document.querySelector("#residentPendingCount");
const residentApprovedCount = document.querySelector("#residentApprovedCount");
const residentCompletedCount = document.querySelector("#residentCompletedCount");
const residentMissedCount = document.querySelector("#residentMissedCount");
const residentRecentRequests = document.querySelector("#residentRecentRequests");
const residentMissedReports = document.querySelector("#residentMissedReports");
const adminAnalytics = document.querySelector("#adminAnalytics");
const requestsByZone = document.querySelector("#requestsByZone");
const requestsByWasteType = document.querySelector("#requestsByWasteType");
const weatherAlertsSection = document.querySelector("#weatherAlertsSection");
const weatherAlertsList = document.querySelector("#weatherAlertsList");
const weatherAlertCount = document.querySelector("#weatherAlertCount");

function createEmptyState(message) {
  return `<p class="muted">${message}</p>`;
}

function getSeverityClass(severity) {
  const classes = {
    Info: "info",
    Warning: "warning",
    Severe: "warning",
    Extreme: "error",
  };
  return classes[severity] || "info";
}

function renderWeatherAlerts(alerts) {
  if (!alerts || alerts.length === 0) {
    weatherAlertsSection.classList.add("hidden");
    return;
  }

  weatherAlertsSection.classList.remove("hidden");
  weatherAlertCount.textContent = alerts.length;

  weatherAlertsList.innerHTML = alerts
    .map(
      (alert) => `
        <article class="stack-item fade-in">
          <div class="section-heading">
            <div>
              <span class="badge ${getSeverityClass(alert.severity)}">${alert.severity}</span>
              <h3>${alert.title}</h3>
            </div>
            ${alert.zone ? `<span class="badge">${alert.zone}</span>` : ""}
          </div>
          <p>${alert.description}</p>
          <p class="muted">Started: ${new Date(alert.alertStart).toLocaleString()}${alert.alertEnd ? ` - Ends: ${new Date(alert.alertEnd).toLocaleString()}` : ""}</p>
        </article>
      `
    )
    .join("");
}

function renderNextCollections(collections) {
  nextCollections.innerHTML = collections.length
    ? collections
        .map(
          (collection) => `
            <article class="stack-item fade-in">
              <div class="section-heading">
                <div>
                  <span class="badge">${collection.zone}</span>
                  <h3>${collection.dayOfWeek} - ${collection.startTime}</h3>
                </div>
                <span class="badge">${collection.wasteTypes.length} waste type(s)</span>
              </div>
              <p>${collection.wasteTypes.join(", ")}</p>
              <p class="muted">Next pickup: ${collection.nextCollectionLabel}</p>
            </article>
          `
        )
        .join("")
    : createEmptyState("No upcoming collections available.");
}

function renderExceptions(exceptions) {
  upcomingExceptions.innerHTML = exceptions.length
    ? exceptions
        .map(
          (item) => `
            <article class="stack-item fade-in">
              <div class="section-heading">
                <div>
                  <span class="badge">${item.zone}</span>
                  <h3>${item.title}</h3>
                </div>
                <span class="badge">${item.exceptionType}</span>
              </div>
              <p class="muted">${item.exceptionDate}${item.adjustedStartTime ? ` at ${item.adjustedStartTime}` : ""}</p>
              <p>${item.notes || "No extra notes provided."}</p>
            </article>
          `
        )
        .join("")
    : createEmptyState("No upcoming holiday or delay notices.");
}

function renderSimpleMetricList(target, items, labelKey) {
  target.innerHTML = items.length
    ? items
        .map(
          (item) => `
            <article class="stack-item fade-in">
              <div class="metric-row">
                <strong>${item[labelKey]}</strong>
                <span class="badge">${item.count}</span>
              </div>
            </article>
          `
        )
        .join("")
    : createEmptyState("No analytics data available yet.");
}

function renderResidentPanel(user, dashboard) {
  if (!user || user.role !== "resident" || !dashboard.residentSummary) {
    residentDashboard.classList.add("hidden");
    return;
  }

  residentDashboard.classList.remove("hidden");
  residentDashboardTitle.textContent = `${user.fullName}'s pickup overview`;
  residentPendingCount.textContent = dashboard.residentSummary.requestsByStatus.pending;
  residentApprovedCount.textContent = dashboard.residentSummary.requestsByStatus.approved;
  residentCompletedCount.textContent = dashboard.residentSummary.requestsByStatus.completed;
  residentMissedCount.textContent = dashboard.residentSummary.openMissedReports;

  residentRecentRequests.innerHTML = dashboard.residentSummary.recentRequests.length
    ? dashboard.residentSummary.recentRequests
        .map(
          (request) => `
            <article class="stack-item fade-in">
              <span class="badge ${request.status.toLowerCase()}">${request.status}</span>
              <h3>${request.wasteType}</h3>
              <p><strong>Pickup Date:</strong> ${request.pickupDate}</p>
              <p class="muted">${request.notes || "No notes added."}</p>
            </article>
          `
        )
        .join("")
    : createEmptyState("No pickup requests yet.");

  residentMissedReports.innerHTML = dashboard.residentSummary.recentMissedReports.length
    ? dashboard.residentSummary.recentMissedReports
        .map(
          (report) => `
            <article class="stack-item fade-in">
              <span class="badge">${report.status}</span>
              <h3>${report.issueType}</h3>
              <p><strong>Report Date:</strong> ${report.reportDate}</p>
              <p class="muted">${report.description}</p>
            </article>
          `
        )
        .join("")
    : createEmptyState("No missed pickup reports yet.");
}

function renderAdminAnalyticsPanel(user, dashboard) {
  if (!user || user.role !== "admin" || !dashboard.analytics) {
    adminAnalytics.classList.add("hidden");
    return;
  }

  adminAnalytics.classList.remove("hidden");
  renderSimpleMetricList(requestsByZone, dashboard.analytics.requestsByZone, "zone");
  renderSimpleMetricList(
    requestsByWasteType,
    dashboard.analytics.requestsByWasteType,
    "wasteType"
  );
}

async function loadDashboard() {
  try {
    const [auth, dashboard, weatherAlerts, notifications] = await Promise.all([
      window.api.get("/api/auth/me"),
      window.api.get("/api/dashboard"),
      window.api.get("/api/weather-alerts/active"),
      window.api.get("/api/notifications"),
    ]);

    totalRequests.textContent = dashboard.totalRequests;
    pendingRequests.textContent = dashboard.pendingRequests;
    approvedRequests.textContent = dashboard.approvedRequests;
    activeZones.textContent = dashboard.activeZones;
    renderNextCollections(dashboard.nextCollections || []);
    renderExceptions(dashboard.upcomingExceptions || []);

    renderWeatherAlerts(weatherAlerts || []);

    renderResidentPanel(auth.user, dashboard);
    renderAdminAnalyticsPanel(auth.user, dashboard);
  } catch (error) {
    nextCollections.innerHTML = createEmptyState(error.message);
    upcomingExceptions.innerHTML = createEmptyState("Unable to load exceptions.");
  }
}

loadDashboard();
