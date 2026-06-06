# System Flow

## Resident Flow

1. A resident opens the request page.
2. The resident enters name, contact number, address, zone, pickup date, and waste type.
3. The system saves the pickup request with a default status of `Pending`.
4. Admin staff review the request and change the status to `Approved`, `Completed`, or `Cancelled`.

## Schedule Flow

1. Admin defines regular waste pickup schedules per zone.
2. Residents open the schedule page and choose their zone.
3. The system shows the next collection date and pickup time.
4. The reminder list tells residents which collection is near.

## Main Entities

- `Users`
- `Pickup Requests`
- `Collection Schedules`
- `Notifications`
- `Waste Types`

## Recommended Future Improvements

- Add user login and admin login
- Send SMS or email reminders
- Add truck/driver assignment
- Add map-based route planning
- Add missed pickup reports
