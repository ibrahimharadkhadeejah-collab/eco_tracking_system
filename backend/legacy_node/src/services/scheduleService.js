const DAY_INDEX = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function getNextCollectionDate(dayOfWeek, startTime) {
  const now = new Date();
  const next = new Date(now);
  const targetDay = DAY_INDEX[dayOfWeek];
  const [hours = 6, minutes = 0] = (startTime || "06:00")
    .split(":")
    .map(Number);

  next.setHours(hours, minutes, 0, 0);

  const dayDifference = (targetDay - next.getDay() + 7) % 7;
  next.setDate(next.getDate() + dayDifference);

  if (dayDifference === 0 && next < now) {
    next.setDate(next.getDate() + 7);
  }

  return next;
}

function formatDisplayDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function enrichSchedules(schedules) {
  const now = new Date();

  return schedules
    .map((schedule) => {
      const nextCollectionDate = getNextCollectionDate(
        schedule.dayOfWeek,
        schedule.startTime
      );
      const daysUntilCollection = Math.round(
        (startOfDay(nextCollectionDate) - startOfDay(now)) / 86400000
      );

      return {
        ...schedule,
        nextCollectionDate: nextCollectionDate.toISOString(),
        nextCollectionLabel: formatDisplayDate(nextCollectionDate),
        daysUntilCollection,
        isToday: startOfDay(nextCollectionDate).getTime() === startOfDay(now).getTime(),
      };
    })
    .sort(
      (left, right) =>
        new Date(left.nextCollectionDate) - new Date(right.nextCollectionDate)
    );
}

function filterSchedulesByZone(schedules, zone) {
  if (!zone) {
    return schedules;
  }

  return schedules.filter(
    (schedule) => schedule.zone.toLowerCase() === zone.toLowerCase()
  );
}

module.exports = {
  enrichSchedules,
  filterSchedulesByZone,
};
