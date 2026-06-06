const { getAllAnnouncements, getAnnouncementById, createAnnouncement, updateAnnouncement, deleteAnnouncement } = require("../repositories/announcementRepository");
const asyncHandler = require("../utils/asyncHandler");

const getAnnouncements = asyncHandler(async (req, res) => {
  const { zone } = req.query;
  const announcements = await getAllAnnouncements(zone);
  res.json(announcements);
});

const getAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await getAnnouncementById(req.params.id);
  if (!announcement) {
    return res.status(404).json({ error: "Announcement not found" });
  }
  res.json(announcement);
});

const createAnnouncementHandler = asyncHandler(async (req, res) => {
  // Set created_by from authenticated user (assuming auth middleware sets req.user)
  const announcementData = {
    ...req.body,
    created_by: req.user.id
  };
  const announcement = await createAnnouncement(announcementData);
  res.status(201).json(announcement);
});

const updateAnnouncementHandler = asyncHandler(async (req, res) => {
  const announcement = await updateAnnouncement(req.params.id, req.body);
  if (!announcement) {
    return res.status(404).json({ error: "Announcement not found" });
  }
  res.json(announcement);
});

const deleteAnnouncementHandler = asyncHandler(async (req, res) => {
  const success = await deleteAnnouncement(req.params.id);
  if (!success) {
    return res.status(404).json({ error: "Announcement not found" });
  }
  res.status(204).send();
});

module.exports = {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement: createAnnouncementHandler,
  updateAnnouncement: updateAnnouncementHandler,
  deleteAnnouncement: deleteAnnouncementHandler
};