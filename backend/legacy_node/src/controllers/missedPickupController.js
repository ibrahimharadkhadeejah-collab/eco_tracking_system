const asyncHandler = require("../utils/asyncHandler");
const missedPickupRepository = require("../repositories/missedPickupRepository");
const {
  createAndDispatchNotification,
} = require("../services/deliveryNotificationService");

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

const getReports = asyncHandler(async (request, response) => {
  const reports =
    request.authUser?.role === "admin"
      ? await missedPickupRepository.getAllReports()
      : await missedPickupRepository.getReportsForUser(request.authUser.id);

  response.json(reports);
});

const createReport = asyncHandler(async (request, response) => {
  const report = await missedPickupRepository.createReport(
    {
      pickupRequestId: request.body.pickupRequestId
        ? Number(request.body.pickupRequestId)
        : null,
      issueType: normalizeText(request.body.issueType),
      description: normalizeText(request.body.description),
      reportDate: normalizeText(request.body.reportDate),
    },
    request.authUser
  );

  await createAndDispatchNotification({
    user: {
      id: report.userId,
      email: report.email,
      phone: report.phone,
    },
    title: "Missed pickup report received",
    message: `Your missed pickup report for ${report.reportDate} has been submitted and is now open.`,
    type: "missed_pickup_created",
  });

  response.status(201).json({
    message: "Missed pickup report submitted successfully.",
    report,
  });
});

const updateReportStatus = asyncHandler(async (request, response) => {
  const report = await missedPickupRepository.updateReportStatus(
    Number(request.params.id),
    normalizeText(request.body.status)
  );

  await createAndDispatchNotification({
    user: {
      id: report.userId,
      email: report.email,
      phone: report.phone,
    },
    title: `Missed pickup report ${report.status}`,
    message: `Your missed pickup report from ${report.reportDate} is now ${report.status}.`,
    type: "missed_pickup_status",
  });

  response.json({
    message: "Missed pickup report updated successfully.",
    report,
  });
});

module.exports = {
  createReport,
  getReports,
  updateReportStatus,
};
