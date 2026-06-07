const adminTotalRequests = document.querySelector("#adminTotalRequests");
const adminPendingRequests = document.querySelector("#adminPendingRequests");
const adminApprovedRequests = document.querySelector("#adminApprovedRequests");
const adminCompletedRequests = document.querySelector("#adminCompletedRequests");
const requestTable = document.querySelector("#requestTable");
const adminAuthPanel = document.querySelector("#adminAuthPanel");
const scheduleForm = document.querySelector("#scheduleForm");
const scheduleIdInput = document.querySelector("#scheduleId");
const scheduleZoneInput = document.querySelector("#scheduleZone");
const scheduleDayInput = document.querySelector("#scheduleDay");
const scheduleStartTimeInput = document.querySelector("#scheduleStartTime");
const scheduleIsActiveInput = document.querySelector("#scheduleIsActive");
const scheduleWasteTypesInput = document.querySelector("#scheduleWasteTypes");
const scheduleNotesInput = document.querySelector("#scheduleNotes");
const scheduleMessage = document.querySelector("#scheduleMessage");
const adminScheduleList = document.querySelector("#adminScheduleList");
const scheduleResetButton = document.querySelector("#scheduleReset");
const adminProtectedSections = document.querySelectorAll(".admin-protected");
const adminZoneAnalytics = document.querySelector("#adminZoneAnalytics");
const adminWasteAnalytics = document.querySelector("#adminWasteAnalytics");
const missedPickupTable = document.querySelector("#missedPickupTable");
const exceptionForm = document.querySelector("#exceptionForm");
const exceptionIdInput = document.querySelector("#exceptionId");
const exceptionZoneInput = document.querySelector("#exceptionZone");
const exceptionDateInput = document.querySelector("#exceptionDate");
const exceptionTypeInput = document.querySelector("#exceptionType");
const exceptionTimeInput = document.querySelector("#exceptionTime");
const exceptionTitleInput = document.querySelector("#exceptionTitle");
const exceptionNotesInput = document.querySelector("#exceptionNotes");
const exceptionIsActiveInput = document.querySelector("#exceptionIsActive");
const exceptionMessage = document.querySelector("#exceptionMessage");
const exceptionList = document.querySelector("#exceptionList");
const exceptionResetButton = document.querySelector("#exceptionReset");

let isAdmin = false;

function getStatusClass(status) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

function createStatusOptions(currentStatus) {
  const statuses = ["Pending", "Approved", "Completed", "Cancelled"];

  return statuses
    .map(
      (status) =>
        `<option value="${status}" ${status === currentStatus ? "selected" : ""}>${status}</option>`
    )
    .join("");
}

function createMissedStatusOptions(currentStatus) {
  const statuses = ["Open", "In Review", "Resolved"];

  return statuses
    .map(
      (status) =>
        `<option value="${status}" ${status === currentStatus ? "selected" : ""}>${status}</option>`
    )
    .join("");
}

function renderMetricList(target, items, labelKey) {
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
    : '<p class="muted">No analytics data yet.</p>';
}

function renderAdminGate(user) {
  adminAuthPanel.classList.remove("hidden");

  if (!user) {
    adminProtectedSections.forEach((section) => section.classList.add("hidden"));
    adminAuthPanel.innerHTML = `
      <div class="auth-banner">
        <div>
          <strong>Admin login required</strong>
          <p class="muted">Sign in as an admin to manage requests, reports, and schedules.</p>
        </div>
        <a class="button primary" href="/admin_login.html">Go to Admin Login</a>
      </div>
    `;
    return false;
  }

  if (user.role !== "admin") {
    adminProtectedSections.forEach((section) => section.classList.add("hidden"));
    adminAuthPanel.innerHTML = `
      <div class="auth-banner">
        <div>
          <strong>Access restricted</strong>
          <p class="muted">You are logged in as a resident. Admin access is required here.</p>
        </div>
        <a class="button ghost" href="/request.html">Open Resident Page</a>
      </div>
    `;
    return false;
  }

  adminProtectedSections.forEach((section) => section.classList.remove("hidden"));
  adminAuthPanel.innerHTML = `
    <div class="auth-banner">
      <div>
        <strong>${user.fullName}</strong>
        <p class="muted">${user.email} | Admin</p>
      </div>
      <button class="button ghost" id="adminLogoutButton" type="button">Logout</button>
    </div>
  `;

  document
    .querySelector("#adminLogoutButton")
    .addEventListener("click", async () => {
      await window.api.logout();
      window.location.replace("/admin_login.html");
    });

  return true;
}

function renderRequests(requests) {
  if (requests.length === 0) {
    requestTable.innerHTML = '<p class="muted">No pickup requests found.</p>';
    return;
  }

  requestTable.innerHTML = requests
    .map(
      (request) => `
        <article class="request-row fade-in">
          <div>
            <h3>${request.name}</h3>
            <p>${request.address}</p>
            <p class="muted">${request.phone} | ${request.zone}</p>
          </div>
          <div>
            <p><strong>Waste Type:</strong> ${request.wasteType}</p>
            <p><strong>Pickup Date:</strong> ${request.pickupDate}</p>
            <p class="muted">${request.notes || "No notes"}</p>
            ${
              request.photoDataUrl
                ? `<div class="file-preview compact"><img src="${request.photoDataUrl}" alt="${request.photoName || "Request photo"}" /><div><strong>${request.photoName || "Attached photo"}</strong></div></div>`
                : ""
            }
          </div>
          <div>
            <span class="badge ${getStatusClass(request.status)}">${request.status}</span>
          </div>
          <div class="request-actions">
            <select data-request-id="${request.id}" aria-label="Request status">
              ${createStatusOptions(request.status)}
            </select>
            <button class="button primary" data-save-id="${request.id}">Save</button>
          </div>
        </article>
      `
    )
    .join("");
}

function renderMissedReports(reports) {
  if (reports.length === 0) {
    missedPickupTable.innerHTML =
      '<p class="muted">No missed pickup reports submitted yet.</p>';
    return;
  }

  missedPickupTable.innerHTML = reports
    .map(
      (report) => `
        <article class="request-row fade-in">
          <div>
            <h3>${report.residentName}</h3>
            <p>${report.zone}</p>
            <p class="muted">${report.phone} | ${report.email}</p>
          </div>
          <div>
            <p><strong>Issue:</strong> ${report.issueType}</p>
            <p><strong>Report Date:</strong> ${report.reportDate}</p>
            <p class="muted">${report.description}</p>
            <p class="muted">${
              report.wasteType
                ? `Linked pickup: ${report.wasteType} on ${report.pickupDate}`
                : "No linked pickup request."
            }</p>
          </div>
          <div>
            <span class="badge ${getStatusClass(report.status)}">${report.status}</span>
          </div>
          <div class="request-actions">
            <select data-report-id="${report.id}" aria-label="Missed report status">
              ${createMissedStatusOptions(report.status)}
            </select>
            <button class="button primary" data-report-save-id="${report.id}">Save</button>
          </div>
        </article>
      `
    )
    .join("");
}

function renderWasteTypeOptions(types) {
  scheduleWasteTypesInput.innerHTML = types
    .map((type) => `<option value="${type.name}">${type.name}</option>`)
    .join("");
}

function clearScheduleForm() {
  scheduleIdInput.value = "";
  scheduleZoneInput.value = "";
  scheduleDayInput.value = "";
  scheduleStartTimeInput.value = "";
  scheduleIsActiveInput.value = "true";
  scheduleNotesInput.value = "";
  Array.from(scheduleWasteTypesInput.options).forEach((option) => {
    option.selected = false;
  });
}

function selectedWasteTypes() {
  return Array.from(scheduleWasteTypesInput.selectedOptions).map(
    (option) => option.value
  );
}

function fillScheduleForm(schedule) {
  scheduleIdInput.value = schedule.id;
  scheduleZoneInput.value = schedule.zone;
  scheduleDayInput.value = schedule.dayOfWeek;
  scheduleStartTimeInput.value = schedule.startTime;
  scheduleIsActiveInput.value = String(schedule.isActive);
  scheduleNotesInput.value = schedule.notes || "";
  Array.from(scheduleWasteTypesInput.options).forEach((option) => {
    option.selected = schedule.wasteTypes.includes(option.value);
  });
}

function renderSchedules(schedules) {
  if (schedules.length === 0) {
    adminScheduleList.innerHTML = '<p class="muted">No schedules available.</p>';
    return;
  }

  adminScheduleList.innerHTML = schedules
    .map(
      (schedule) => `
        <article class="stack-item fade-in">
          <div class="section-heading">
            <div>
              <span class="badge">${schedule.zone}</span>
              <h3>${schedule.dayOfWeek} - ${schedule.startTime}</h3>
            </div>
            <span class="badge ${schedule.isActive ? "approved" : "cancelled"}">
              ${schedule.isActive ? "Active" : "Inactive"}
            </span>
          </div>
          <p>${schedule.wasteTypes.join(", ")}</p>
          <p class="muted">${schedule.notes || "No notes provided."}</p>
          <div class="inline-actions">
            <button class="button ghost" data-edit-schedule="${schedule.id}">Edit</button>
            <button class="button ghost" data-delete-schedule="${schedule.id}">Delete</button>
          </div>
        </article>
      `
    )
    .join("");
}

function clearExceptionForm() {
  exceptionIdInput.value = "";
  exceptionZoneInput.value = "";
  exceptionDateInput.value = "";
  exceptionTypeInput.value = "";
  exceptionTimeInput.value = "";
  exceptionTitleInput.value = "";
  exceptionNotesInput.value = "";
  exceptionIsActiveInput.value = "true";
}

function fillExceptionForm(exception) {
  exceptionIdInput.value = exception.id;
  exceptionZoneInput.value = exception.zone;
  exceptionDateInput.value = exception.exceptionDate;
  exceptionTypeInput.value = exception.exceptionType;
  exceptionTimeInput.value = exception.adjustedStartTime || "";
  exceptionTitleInput.value = exception.title;
  exceptionNotesInput.value = exception.notes || "";
  exceptionIsActiveInput.value = String(exception.isActive);
}

function renderExceptions(exceptions) {
  if (exceptions.length === 0) {
    exceptionList.innerHTML = '<p class="muted">No schedule exceptions created.</p>';
    return;
  }

  exceptionList.innerHTML = exceptions
    .map(
      (exception) => `
        <article class="stack-item fade-in">
          <div class="section-heading">
            <div>
              <span class="badge">${exception.zone}</span>
              <h3>${exception.title}</h3>
            </div>
            <span class="badge ${exception.isActive ? "approved" : "cancelled"}">
              ${exception.exceptionType}
            </span>
          </div>
          <p class="muted">${exception.exceptionDate}${exception.adjustedStartTime ? ` at ${exception.adjustedStartTime}` : ""}</p>
          <p>${exception.notes || "No notes provided."}</p>
          <div class="inline-actions">
            <button class="button ghost" data-edit-exception="${exception.id}">Edit</button>
            <button class="button ghost" data-delete-exception="${exception.id}">Delete</button>
          </div>
        </article>
      `
    )
    .join("");
}

async function loadAdminDashboard() {
  const [dashboard, requests, schedules, missedReports, exceptions] = await Promise.all([
    window.api.get("/api/dashboard"),
    window.api.get("/api/requests"),
    window.api.get("/api/schedules?includeInactive=true"),
    window.api.get("/api/missed-pickups"),
    window.api.get("/api/schedule-exceptions?includeInactive=true"),
  ]);

  adminTotalRequests.textContent = dashboard.totalRequests;
  adminPendingRequests.textContent = dashboard.pendingRequests;
  adminApprovedRequests.textContent = dashboard.approvedRequests;
  adminCompletedRequests.textContent = dashboard.completedRequests;
  renderRequests(requests);
  renderSchedules(schedules);
  renderMissedReports(missedReports);
  renderExceptions(exceptions);
  renderMetricList(adminZoneAnalytics, dashboard.analytics?.requestsByZone || [], "zone");
  renderMetricList(
    adminWasteAnalytics,
    dashboard.analytics?.requestsByWasteType || [],
    "wasteType"
  );
}

async function bootstrapAdmin() {
   const auth = await window.api.get("/api/auth/me");
   isAdmin = renderAdminGate(auth.user);

   if (!isAdmin) {
     return;
   }

   const wasteTypes = await window.api.get("/api/waste-types");
   renderWasteTypeOptions(wasteTypes);
   await loadAdminDashboard();
   
   // Add export functionality
   const exportRequestsBtn = document.querySelector("#exportRequestsBtn");
   if (exportRequestsBtn) {
     exportRequestsBtn.addEventListener("click", exportRequests);
   }
 }
 
async function exportRequests() {
   try {
     const response = await window.api.get("/api/requests/export");
     if (!response.ok) {
       throw new Error("Failed to export requests");
     }
     
     // For CSV export, we'll create a blob and trigger download
     const blob = await response.blob();
     const url = window.URL.createObjectURL(blob);
     const a = document.createElement('a');
     a.href = url;
     a.download = `pickup-requests-${new Date().toISOString().slice(0,10)}.csv`;
     document.body.appendChild(a);
     a.click();
     a.remove();
     window.URL.revokeObjectURL(url);
   } catch (error) {
     alert(`Export failed: ${error.message}`);
   }
 }

requestTable.addEventListener("click", async (event) => {
  const saveId = event.target.getAttribute("data-save-id");

  if (!saveId || !isAdmin) {
    return;
  }

  const select = requestTable.querySelector(`select[data-request-id="${saveId}"]`);

  try {
    await window.api.patch(`/api/requests/${saveId}/status`, {
      status: select.value,
    });
    await loadAdminDashboard();
  } catch (error) {
    alert(error.message);
  }
});

missedPickupTable.addEventListener("click", async (event) => {
  const saveId = event.target.getAttribute("data-report-save-id");

  if (!saveId || !isAdmin) {
    return;
  }

  const select = missedPickupTable.querySelector(`select[data-report-id="${saveId}"]`);

  try {
    await window.api.patch(`/api/missed-pickups/${saveId}/status`, {
      status: select.value,
    });
    await loadAdminDashboard();
  } catch (error) {
    alert(error.message);
  }
});

scheduleForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    zone: scheduleZoneInput.value.trim(),
    dayOfWeek: scheduleDayInput.value,
    startTime: scheduleStartTimeInput.value,
    isActive: scheduleIsActiveInput.value === "true",
    notes: scheduleNotesInput.value.trim(),
    wasteTypes: selectedWasteTypes(),
  };

  try {
    if (scheduleIdInput.value) {
      await window.api.patch(`/api/schedules/${scheduleIdInput.value}`, payload);
      scheduleMessage.textContent = "Schedule updated successfully.";
    } else {
      await window.api.post("/api/schedules", payload);
      scheduleMessage.textContent = "Schedule created successfully.";
    }

    clearScheduleForm();
    await loadAdminDashboard();
  } catch (error) {
    scheduleMessage.textContent = error.message;
  }
});

scheduleResetButton.addEventListener("click", () => {
  clearScheduleForm();
  scheduleMessage.textContent = "";
});

adminScheduleList.addEventListener("click", async (event) => {
  const editId = event.target.getAttribute("data-edit-schedule");
  const deleteId = event.target.getAttribute("data-delete-schedule");

  if (editId) {
    const schedules = await window.api.get("/api/schedules?includeInactive=true");
    const targetSchedule = schedules.find(
      (schedule) => String(schedule.id) === String(editId)
    );

    if (targetSchedule) {
      fillScheduleForm(targetSchedule);
      scheduleMessage.textContent = "Editing selected schedule.";
      window.scrollTo({ top: scheduleForm.offsetTop - 120, behavior: "smooth" });
    }

    return;
  }

  if (deleteId) {
    if (!window.confirm("Delete this schedule?")) {
      return;
    }

    try {
      await window.api.delete(`/api/schedules/${deleteId}`);
      scheduleMessage.textContent = "Schedule deleted successfully.";
      await loadAdminDashboard();
    } catch (error) {
      scheduleMessage.textContent = error.message;
    }
  }
});

exceptionForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    zone: exceptionZoneInput.value,
    exceptionDate: exceptionDateInput.value,
    exceptionType: exceptionTypeInput.value,
    adjustedStartTime: exceptionTimeInput.value,
    title: exceptionTitleInput.value.trim(),
    notes: exceptionNotesInput.value.trim(),
    isActive: exceptionIsActiveInput.value === "true",
  };

  try {
    if (exceptionIdInput.value) {
      await window.api.patch(
        `/api/schedule-exceptions/${exceptionIdInput.value}`,
        payload
      );
      exceptionMessage.textContent = "Schedule exception updated successfully.";
    } else {
      await window.api.post("/api/schedule-exceptions", payload);
      exceptionMessage.textContent = "Schedule exception created successfully.";
    }

    clearExceptionForm();
    await loadAdminDashboard();
  } catch (error) {
    exceptionMessage.textContent = error.message;
  }
});

exceptionResetButton.addEventListener("click", () => {
  clearExceptionForm();
  exceptionMessage.textContent = "";
});

exceptionList.addEventListener("click", async (event) => {
  const editId = event.target.getAttribute("data-edit-exception");
  const deleteId = event.target.getAttribute("data-delete-exception");

  if (editId) {
    const exceptions = await window.api.get(
      "/api/schedule-exceptions?includeInactive=true"
    );
    const target = exceptions.find((item) => String(item.id) === String(editId));

    if (target) {
      fillExceptionForm(target);
      exceptionMessage.textContent = "Editing selected exception.";
      window.scrollTo({ top: exceptionForm.offsetTop - 120, behavior: "smooth" });
    }

    return;
  }

  if (deleteId) {
    if (!window.confirm("Delete this schedule exception?")) {
      return;
    }

    try {
      await window.api.delete(`/api/schedule-exceptions/${deleteId}`);
      exceptionMessage.textContent = "Schedule exception deleted successfully.";
      await loadAdminDashboard();
    } catch (error) {
      exceptionMessage.textContent = error.message;
    }
  }
});

bootstrapAdmin().catch((error) => {
  adminAuthPanel.classList.remove("hidden");
  adminAuthPanel.innerHTML = `<p class="muted">${error.message}</p>`;
});
