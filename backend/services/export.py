import csv
import io
from typing import List

from fastapi.responses import StreamingResponse

from ..models import PickupRequest


def build_request_export(rows: List[PickupRequest]) -> StreamingResponse:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(
        [
            "ID",
            "Name",
            "Phone",
            "Address",
            "Zone",
            "Waste Type",
            "Pickup Date",
            "Notes",
            "Status",
            "Created At",
        ]
    )
    for item in rows:
        writer.writerow(
            [
                item.id,
                item.user.full_name if item.user else "",
                item.user.phone if item.user else "",
                item.user.address if item.user else "",
                item.user.zone if item.user else "",
                item.waste_type.name if item.waste_type else "",
                item.preferred_pickup_date.isoformat()
                if item.preferred_pickup_date
                else "",
                item.notes or "",
                item.status,
                item.created_at.isoformat() if item.created_at else "",
            ]
        )
    output.seek(0)
    return StreamingResponse(
        output,
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=pickup-requests.csv"
        },
    )
