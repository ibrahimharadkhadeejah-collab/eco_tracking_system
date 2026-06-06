const pickupForm = document.querySelector("#pickupForm");
const formMessage = document.querySelector("#formMessage");
const wasteTypeSelect = document.querySelector("#wasteType");
const authPanel = document.querySelector("#requestAuthPanel");
const myRequestsList = document.querySelector("#myRequestsList");
const requestPhotoInput = document.querySelector("#requestPhoto");
const requestPhotoPreview = document.querySelector("#requestPhotoPreview");
const missedPickupForm = document.querySelector("#missedPickupForm");
const missedPickupRequestId = document.querySelector("#missedPickupRequestId");
const missedPickupIssueType = document.querySelector("#missedPickupIssueType");
const missedPickupReportDate = document.querySelector("#missedPickupReportDate");
const missedPickupDescription = document.querySelector("#missedPickupDescription");
const missedPickupMessage = document.querySelector("#missedPickupMessage");
const missedPickupList = document.querySelector("#missedPickupList");

let requestPhotoPayload = {
  photoName: "",
  photoType: "",
  photoDataUrl: "",
};

function getStatusClass(status) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

function createEmptyState(message) {
  return `<p class="muted">${message}</p>`;
}

function renderWasteTypes(types) {
  wasteTypeSelect.innerHTML = `
    <option value="">Select waste type</option>
    ${types
      .map(
        (type) =>
          `<option value="${type.name}">${type.name} - ${type.description}</option>`
      )
      .join("")}
  `;
}

function renderRequestPhotoPreview() {
  if (!requestPhotoPayload.photoDataUrl) {
    requestPhotoPreview.classList.add("hidden");
    requestPhotoPreview.innerHTML = "";
    return;
  }

  requestPhotoPreview.classList.remove("hidden");
  requestPhotoPreview.innerHTML = `
    <img src="${requestPhotoPayload.photoDataUrl}" alt="Request preview" />
    <div>
      <strong>${requestPhotoPayload.photoName}</strong>
      <p class="muted">${requestPhotoPayload.photoType}</p>
    </div>
  `;
}

function renderMyRequests(requests) {
  if (!requests.length) {
    myRequestsList.innerHTML = createEmptyState(
      "You do not have any pickup requests yet."
    );
    missedPickupRequestId.innerHTML =
      '<option value="">Optional request link</option>';
    return;
  }

  myRequestsList.innerHTML = requests
    .map(
      (request) => `
        <article class="stack-item fade-in">
          <div class="section-heading">
            <div>
              <span class="badge ${getStatusClass(request.status)}">${request.status}</span>
              <h3>${request.wasteType}</h3>
            </div>
            <span class="badge">${request.zone}</span>
          </div>
          <p><strong>Pickup Date:</strong> ${request.pickupDate}</p>
          <p class="muted">${request.notes || "No notes added."}</p>
          ${
            request.photoDataUrl
              ? `<div class="file-preview compact"><img src="${request.photoDataUrl}" alt="${request.photoName || "Request photo"}" /><div><strong>${request.photoName || "Attached photo"}</strong></div></div>`
              : ""
          }
        </article>
      `
    )
    .join("");

  missedPickupRequestId.innerHTML = `
    <option value="">Optional request link</option>
    ${requests
      .map(
        (request) =>
          `<option value="${request.id}">${request.wasteType} - ${request.pickupDate} (${request.status})</option>`
      )
      .join("")}
  `;
}

function renderMissedReports(reports) {
  if (!reports.length) {
    missedPickupList.innerHTML = createEmptyState(
      "No missed pickup reports have been submitted."
    );
    return;
  }

  missedPickupList.innerHTML = reports
    .map(
      (report) => `
        <article class="stack-item fade-in">
          <div class="section-heading">
            <div>
              <span class="badge ${getStatusClass(report.status)}">${report.status}</span>
              <h3>${report.issueType}</h3>
            </div>
            <span class="badge">${report.reportDate}</span>
          </div>
          <p>${report.description}</p>
          <p class="muted">${
            report.wasteType
              ? `Linked request: ${report.wasteType} on ${report.pickupDate}`
              : "No linked request."
          }</p>
        </article>
      `
    )
    .join("");
}

function renderAuthPanel(user) {
  authPanel.classList.remove("hidden");

  if (!user) {
    authPanel.innerHTML = `
      <div>
        <strong>Resident login required</strong>
        <p class="muted">Create an account or sign in before submitting a pickup request.</p>
      </div>
      <a class="button primary" href="/login.html">Login or Register</a>
    `;
    pickupForm.classList.add("hidden");
    missedPickupForm.classList.add("hidden");
    myRequestsList.innerHTML = createEmptyState(
      "Sign in as a resident to view your pickup requests."
    );
    missedPickupList.innerHTML = createEmptyState(
      "Sign in as a resident to file missed pickup reports."
    );
    return;
  }

  if (user.role !== "resident") {
    authPanel.innerHTML = `
      <div>
        <strong>Resident access only</strong>
        <p class="muted">Admin accounts manage schedules and request approvals from the admin page.</p>
      </div>
      <a class="button ghost" href="/admin.html">Open Admin Page</a>
    `;
    pickupForm.classList.add("hidden");
    missedPickupForm.classList.add("hidden");
    myRequestsList.innerHTML = createEmptyState(
      "Resident accounts can view their personal pickup requests here."
    );
    missedPickupList.innerHTML = createEmptyState(
      "Resident accounts can submit missed pickup reports here."
    );
    return;
  }

  authPanel.innerHTML = `
    <div>
      <strong>${user.fullName}</strong>
      <p class="muted">${user.email} | ${user.zone}</p>
    </div>
    <button class="button ghost" id="logoutButton" type="button">Logout</button>
  `;
  pickupForm.classList.remove("hidden");
  missedPickupForm.classList.remove("hidden");

  pickupForm.elements.name.value = user.fullName || "";
  pickupForm.elements.phone.value = user.phone || "";
  pickupForm.elements.address.value = user.address || "";
  pickupForm.elements.zone.value = user.zone || "";
  missedPickupReportDate.value = new Date().toISOString().slice(0, 10);

  document.querySelector("#logoutButton").addEventListener("click", async () => {
    await window.api.post("/api/auth/logout", {});
    window.location.reload();
  });
}

async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function loadWasteTypes() {
  const types = await window.api.get("/api/waste-types");
  renderWasteTypes(types);
}

async function loadResidentState() {
  const auth = await window.api.get("/api/auth/me");
  const user = auth.user;
  renderAuthPanel(user);

  if (user?.role === "resident") {
    const [myRequests, myReports] = await Promise.all([
      window.api.get("/api/requests/me"),
      window.api.get("/api/missed-pickups"),
    ]);
    renderMyRequests(myRequests);
    renderMissedReports(myReports);
  }
}

requestPhotoInput.addEventListener("change", async () => {
  const file = requestPhotoInput.files[0];

  if (!file) {
    requestPhotoPayload = {
      photoName: "",
      photoType: "",
      photoDataUrl: "",
    };
    renderRequestPhotoPreview();
    return;
  }

  if (file.size > 1_500_000) {
    formMessage.textContent = "Please choose an image smaller than 1.5 MB.";
    requestPhotoInput.value = "";
    return;
  }

  requestPhotoPayload = {
    photoName: file.name,
    photoType: file.type,
    photoDataUrl: await fileToDataUrl(file),
  };
  renderRequestPhotoPreview();
});

pickupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(pickupForm);
  const payload = {
    ...Object.fromEntries(formData.entries()),
    ...requestPhotoPayload,
  };

  try {
    await window.api.post("/api/requests", payload);
    formMessage.textContent = "Pickup request submitted successfully.";
    pickupForm.elements.notes.value = "";
    pickupForm.elements.wasteType.value = "";
    requestPhotoInput.value = "";
    requestPhotoPayload = {
      photoName: "",
      photoType: "",
      photoDataUrl: "",
    };
    renderRequestPhotoPreview();
    const [myRequests, myReports] = await Promise.all([
      window.api.get("/api/requests/me"),
      window.api.get("/api/missed-pickups"),
    ]);
    renderMyRequests(myRequests);
    renderMissedReports(myReports);
  } catch (error) {
    formMessage.textContent = error.message;
  }
});

missedPickupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    pickupRequestId: missedPickupRequestId.value,
    issueType: missedPickupIssueType.value,
    description: missedPickupDescription.value.trim(),
    reportDate: missedPickupReportDate.value,
  };

  try {
    await window.api.post("/api/missed-pickups", payload);
    missedPickupMessage.textContent =
      "Missed pickup report submitted successfully.";
    missedPickupForm.reset();
    missedPickupReportDate.value = new Date().toISOString().slice(0, 10);
    const reports = await window.api.get("/api/missed-pickups");
    renderMissedReports(reports);
  } catch (error) {
    missedPickupMessage.textContent = error.message;
  }
});

Promise.all([loadWasteTypes(), loadResidentState()]).catch((error) => {
  formMessage.textContent = error.message;
});
