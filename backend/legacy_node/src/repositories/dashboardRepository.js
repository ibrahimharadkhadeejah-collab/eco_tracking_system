const requestRepository = require("./requestRepository");
const missedPickupRepository = require("./missedPickupRepository");
const scheduleExceptionRepository = require("./scheduleExceptionRepository");
const scheduleRepository = require("./scheduleRepository");

async function getDashboardSummary(authUser) {
  const requestPromise =
    authUser?.role === "resident"
      ? requestRepository.getRequestsForUser(authUser.id)
      : requestRepository.getAllRequests();

  const [requests, schedules] = await Promise.all([
    requestPromise,
    scheduleRepository.getEnrichedSchedules(),
  ]);

  const upcomingExceptions = await scheduleExceptionRepository.getExceptions({
    zone: authUser?.role === "resident" ? authUser.zone : undefined,
    upcomingOnly: true,
  });

  if (authUser?.role === "resident") {
    const missedReports = await missedPickupRepository.getReportsForUser(authUser.id);
    const nextCollections = schedules
      .filter((item) => item.zone === authUser.zone)
      .slice(0, 3);

    return {
      totalRequests: requests.length,
      pendingRequests: requests.filter((item) => item.status === "Pending").length,
      approvedRequests: requests.filter((item) => item.status === "Approved").length,
      completedRequests: requests.filter((item) => item.status === "Completed").length,
      activeZones: new Set(schedules.map((item) => item.zone)).size,
      nextCollections,
      residentSummary: {
        recentRequests: requests.slice(0, 3),
        requestsByStatus: {
          pending: requests.filter((item) => item.status === "Pending").length,
          approved: requests.filter((item) => item.status === "Approved").length,
          completed: requests.filter((item) => item.status === "Completed").length,
          cancelled: requests.filter((item) => item.status === "Cancelled").length,
        },
        openMissedReports: missedReports.filter((item) => item.status !== "Resolved")
          .length,
        recentMissedReports: missedReports.slice(0, 3),
      },
      upcomingExceptions: upcomingExceptions.slice(0, 4),
    };
  }

  const missedReports = await missedPickupRepository.getAllReports();
  const requestsByZone = Array.from(
    requests.reduce((map, item) => {
      map.set(item.zone, (map.get(item.zone) || 0) + 1);
      return map;
    }, new Map())
  ).map(([zone, count]) => ({ zone, count }));

  const requestsByWasteType = Array.from(
    requests.reduce((map, item) => {
      map.set(item.wasteType, (map.get(item.wasteType) || 0) + 1);
      return map;
    }, new Map())
  ).map(([wasteType, count]) => ({ wasteType, count }));

  return {
    totalRequests: requests.length,
    pendingRequests: requests.filter((item) => item.status === "Pending").length,
    approvedRequests: requests.filter((item) => item.status === "Approved").length,
    completedRequests: requests.filter((item) => item.status === "Completed").length,
    activeZones: new Set(schedules.map((item) => item.zone)).size,
    nextCollections: schedules.slice(0, 3),
    analytics: {
      requestsByZone,
      requestsByWasteType,
      missedPickupSummary: {
        total: missedReports.length,
        open: missedReports.filter((item) => item.status === "Open").length,
        inReview: missedReports.filter((item) => item.status === "In Review").length,
        resolved: missedReports.filter((item) => item.status === "Resolved").length,
      },
      recentMissedReports: missedReports.slice(0, 5),
    },
    upcomingExceptions: upcomingExceptions.slice(0, 5),
  };
}

module.exports = {
  getDashboardSummary,
};
