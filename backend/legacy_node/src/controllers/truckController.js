const { getAllTrucks, getTruckById, createTruck, updateTruck, deleteTruck } = require("../repositories/truckRepository");
const { getTruckAssignments, assignTruckToSchedule, unassignTruckFromSchedule } = require("../repositories/truckAssignmentRepository");
const asyncHandler = require("../utils/asyncHandler");

const getTrucks = asyncHandler(async (req, res) => {
  const trucks = await getAllTrucks();
  res.json(trucks);
});

const getTruck = asyncHandler(async (req, res) => {
  const truck = await getTruckById(req.params.id);
  if (!truck) {
    return res.status(404).json({ error: "Truck not found" });
  }
  res.json(truck);
});

const createTruckHandler = asyncHandler(async (req, res) => {
  const truck = await createTruck(req.body);
  res.status(201).json(truck);
});

const updateTruckHandler = asyncHandler(async (req, res) => {
  const truck = await updateTruck(req.params.id, req.body);
  if (!truck) {
    return res.status(404).json({ error: "Truck not found" });
  }
  res.json(truck);
});

const deleteTruckHandler = asyncHandler(async (req, res) => {
  const success = await deleteTruck(req.params.id);
  if (!success) {
    return res.status(404).json({ error: "Truck not found" });
  }
  res.status(204).send();
});

const getTruckAssignmentsHandler = asyncHandler(async (req, res) => {
  const assignments = await getTruckAssignments(req.params.truckId);
  res.json(assignments);
});

const assignTruckHandler = asyncHandler(async (req, res) => {
  const assignment = await assignTruckToSchedule(req.body);
  res.status(201).json(assignment);
});

const unassignTruckHandler = asyncHandler(async (req, res) => {
  const success = await unassignTruckFromSchedule(req.params.id);
  if (!success) {
    return res.status(404).json({ error: "Assignment not found" });
  }
  res.status(204).send();
});

module.exports = {
  getTrucks,
  getTruck,
  createTruck: createTruckHandler,
  updateTruck: updateTruckHandler,
  deleteTruck: deleteTruckHandler,
  getTruckAssignments: getTruckAssignmentsHandler,
  assignTruck: assignTruckHandler,
  unassignTruck: unassignTruckHandler
};