const asyncHandler = require("../utils/asyncHandler");
const requestRepository = require("../repositories/requestRepository");
const {
  createAndDispatchNotification,
} = require("../services/deliveryNotificationService");

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validatePickupRequest(payload) {
  const requiredFields = [
    "name",
    "phone",
    "address",
    "zone",
    "wasteType",
    "pickupDate",
  ];

  const missingFields = requiredFields.filter(
    (field) => !normalizeText(payload[field])
  );

  if (missingFields.length > 0) {
    const error = new Error(`Missing required fields: ${missingFields.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }
}

const getRequests = asyncHandler(async (request, response) => {
  const requests = await requestRepository.getAllRequests();
  response.json(requests);
});

const getMyRequests = asyncHandler(async (request, response) => {
  const requests = await requestRepository.getRequestsForUser(request.authUser.id);
  response.json(requests);
});

const createRequest = asyncHandler(async (request, response) => {
  validatePickupRequest(request.body);

  const createdRequest = await requestRepository.createRequest({
    name: normalizeText(request.body.name),
    phone: normalizeText(request.body.phone),
    address: normalizeText(request.body.address),
    zone: normalizeText(request.body.zone),
    wasteType: normalizeText(request.body.wasteType),
    pickupDate: normalizeText(request.body.pickupDate),
    notes: normalizeText(request.body.notes),
    photoName: normalizeText(request.body.photoName),
    photoType: normalizeText(request.body.photoType),
    photoDataUrl: normalizeText(request.body.photoDataUrl),
  }, request.authUser);

  await createAndDispatchNotification({
    user: {
      id: createdRequest.userId,
      email: createdRequest.email,
      phone: createdRequest.phone,
    },
    title: "Pickup request received",
    message: `Your ${createdRequest.wasteType} pickup request for ${createdRequest.pickupDate} has been received and is now pending.`,
    type: "request_created",
  });

  response.status(201).json({
    message: "Pickup request submitted successfully.",
    request: createdRequest,
  });
});

const updateRequestStatus = asyncHandler(async (request, response) => {
  const updatedRequest = await requestRepository.updateRequestStatus(
    Number(request.params.id),
    normalizeText(request.body.status)
  );

  await createAndDispatchNotification({
    user: {
      id: updatedRequest.userId,
      email: updatedRequest.email,
      phone: updatedRequest.phone,
    },
    title: `Pickup request ${updatedRequest.status}`,
    message: `Your ${updatedRequest.wasteType} pickup scheduled for ${updatedRequest.pickupDate} is now ${updatedRequest.status}.`,
    type: "request_status",
  });

  response.json({
    message: "Pickup request updated successfully.",
    request: updatedRequest,
  });
});

const exportRequests = asyncHandler(async (request, response) => {
   // Only allow admins to export
   if (request.authUser.role !== 'admin') {
     response.status(403).json({ error: "Access denied" });
     return;
   }
   
   const requests = await requestRepository.getAllRequests();
   
   // Set CSV headers
   response.setHeader('Content-Type', 'text/csv');
   response.setHeader('Content-Disposition', 'attachment; filename=pickup-requests.csv');
   
   // Create CSV content
   const csvHeader = 'ID,Name,Phone,Address,Zone,Waste Type,Pickup Date,Notes,Status,Created At\n';
   const csvRows = requests.map(request => {
     return `"${request.id}","${request.name}","${request.phone}","${request.address}","${request.zone}","${request.wasteType}","${request.pickupDate}","${request.notes.replace(/"/g, '""')}","${request.status}","${request.created_at}"`;
   });
   
   response.send(csvHeader + csvRows.join('\n'));
 });

module.exports = {
   createRequest,
   getRequests,
   getMyRequests,
   updateRequestStatus,
   exportRequests
};
