const zoneFilter = document.querySelector("#zoneFilter");
const scheduleList = document.querySelector("#scheduleList");
const notificationList = document.querySelector("#notificationList");
const exceptionList = document.querySelector("#exceptionList");

function createScheduleMarkup(schedules) {
  if (schedules.length === 0) {
    return '<p class="muted">No schedule found for the selected zone.</p>';
  }

  return schedules
    .map(
      (schedule) => `
        <article class="stack-item fade-in">
          <div class="section-heading">
            <div>
              <span class="badge">${schedule.zone}</span>
              <h3>${schedule.dayOfWeek} - ${schedule.startTime}</h3>
            </div>
            <span class="badge ${schedule.isToday ? "warn" : ""}">
              ${schedule.isToday ? "Pickup Today" : `In ${schedule.daysUntilCollection} day(s)`}
            </span>
          </div>
          <p>${schedule.wasteTypes.join(", ")}</p>
          <p class="muted">Next pickup: ${schedule.nextCollectionLabel}</p>
          <p class="muted">${schedule.notes}</p>
        </article>
      `
    )
    .join("");
}

function createNotificationMarkup(notifications) {
  if (notifications.length === 0) {
    return '<p class="muted">No reminders yet.</p>';
  }

  return notifications
    .map(
      (notification) => `
        <article class="stack-item fade-in">
          <span class="badge">${notification.type}</span>
          <h3>${notification.title}</h3>
          <p>${notification.message}</p>
        </article>
      `
    )
    .join("");
}

function createExceptionMarkup(exceptions) {
  if (exceptions.length === 0) {
    return '<p class="muted">No active holiday or delay notices.</p>';
  }

  return exceptions
    .map(
      (exception) => `
        <article class="stack-item fade-in">
          <div class="section-heading">
            <div>
              <span class="badge">${exception.zone}</span>
              <h3>${exception.title}</h3>
            </div>
            <span class="badge">${exception.exceptionType}</span>
          </div>
          <p class="muted">${exception.exceptionDate}${exception.adjustedStartTime ? ` at ${exception.adjustedStartTime}` : ""}</p>
          <p>${exception.notes || "No extra notes provided."}</p>
        </article>
      `
    )
    .join("");
}

async function loadScheduleData() {
  const zone = zoneFilter.value;
  const query = zone ? `?zone=${encodeURIComponent(zone)}` : "";
  const upcomingQuery = zone
    ? `?zone=${encodeURIComponent(zone)}&upcoming=true`
    : "?upcoming=true";

  try {
    const [schedules, notifications, exceptions] = await Promise.all([
      window.api.get(`/api/schedules${query}`),
      window.api.get(`/api/notifications${query}`),
      window.api.get(`/api/schedule-exceptions${upcomingQuery}`),
    ]);

    scheduleList.innerHTML = createScheduleMarkup(schedules);
    notificationList.innerHTML = createNotificationMarkup(notifications);
    exceptionList.innerHTML = createExceptionMarkup(exceptions);
  } catch (error) {
    scheduleList.innerHTML = `<p class="muted">${error.message}</p>`;
    notificationList.innerHTML = "";
    exceptionList.innerHTML = "";
  }
}

zoneFilter.addEventListener("change", loadScheduleData);
loadScheduleData();
