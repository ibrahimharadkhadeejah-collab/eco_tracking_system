const todayAssignments = document.querySelector("#todayAssignments");
const collectorAnnouncements = document.querySelector("#collectorAnnouncements");

// Mock user data - in a real app, this would come from auth
const currentUser = {
  id: 1,
  full_name: "Collector User",
  role: "collector"
};

// Load today's assignments for the collector
async function loadTodayAssignments() {
  try {
    // In a real implementation, we'd get assignments for the logged-in collector
    // For now, we'll get all active assignments
    const response = await window.api.get("/trucks/assignments");
    // This would need to be adapted to actually work with our API structure
    // For demo purposes, we'll simulate some data
    
    // Simulated data for demonstration
    const assignments = [
      {
        id: 1,
        zone: "North Zone",
        day_of_week: "Monday",
        start_time: "06:00",
        license_plate: "ECO-001",
        vehicle_type: "Garbage Truck",
        waste_types: ["Biodegradable", "Residual"],
        notes: "Place bins outside before 6:00 AM.",
        status: "pending"
      },
      {
        id: 2,
        zone: "South Zone",
        day_of_week: "Tuesday",
        start_time: "06:30",
        license_plate: "ECO-002",
        vehicle_type: "Recycling Truck",
        waste_types: ["Recyclable"],
        notes: "Secure bags before pickup.",
        status: "pending"
      }
    ];
    
    todayAssignments.innerHTML = assignments.map(assignment => `
      <article class="assignment-card">
        <div class="assignment-header">
          <span class="zone-badge">${assignment.zone}</span>
          <h3>${assignment.day_of_week} - ${assignment.start_time}</h3>
          <span class="status-badge status-${assignment.status}">${assignment.status.toUpperCase()}</span>
        </div>
        <div class="assignment-body">
          <p><strong>Truck:</strong> ${assignment.license_plate} (${assignment.vehicle_type})</p>
          <p><strong>Waste Types:</strong> ${assignment.waste_types.join(", ")}</p>
          <p>${assignment.notes}</p>
        </div>
        <div class="assignment-footer">
          <button class="btn-complete" onclick="markAssignmentComplete(${assignment.id})">
            Mark Route Complete
          </button>
        </div>
      </article>
    `).join("");
  } catch (error) {
    todayAssignments.innerHTML = `<p class="muted">Error loading assignments: ${error.message}</p>`;
  }
}

// Load announcements for collector
async function loadCollectorAnnouncements() {
  try {
    const response = await window.api.get("/announcements");
    // Again, adapting for demo purposes
    
    // Simulated announcements
    const announcements = [
      {
        id: 1,
        title: "System Maintenance Notice",
        message: "The EcoTracking system will undergo maintenance tonight from 2AM to 4AM. Service may be temporarily unavailable.",
        type: "Maintenance",
        is_active: true
      },
      {
        id: 2,
        title: "Holiday Schedule Update",
        message: "Please note adjusted pickup times for the upcoming barangay holiday. Check the schedule page for details.",
        type: "General",
        is_active: true
      }
    ];
    
    collectorAnnouncements.innerHTML = announcements.map(announcement => `
      <article class="stack-item fade-in">
        <div class="section-heading">
          <h3>${announcement.title}</h3>
          <span class="badge">${announcement.type}</span>
        </div>
        <p>${announcement.message}</p>
      </article>
    `).join("");
  } catch (error) {
    collectorAnnouncements.innerHTML = `<p class="muted">Error loading announcements: ${error.message}</p>`;
  }
}

// Mark assignment as complete
async function markAssignmentComplete(assignmentId) {
  if (!confirm("Are you sure you want to mark this assignment as complete?")) {
    return;
  }
  
  try {
    // In a real implementation, we'd update the assignment status
    // For demo, we'll just update the UI
    alert("Assignment marked as complete!");
    loadTodayAssignments(); // Reload to reflect changes
  } catch (error) {
    alert(`Error updating assignment: ${error.message}`);
  }
}

// Initialize the collector dashboard
loadTodayAssignments();
loadCollectorAnnouncements();

// Refresh data every 5 minutes (for live updates)
setInterval(() => {
  loadTodayAssignments();
  loadCollectorAnnouncements();
}, 5 * 60 * 1000);