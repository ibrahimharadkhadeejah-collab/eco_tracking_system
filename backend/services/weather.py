from typing import Optional

from sqlalchemy import func

from ..models import WeatherAlert


def filter_weather_by_zone(query, zone: Optional[str]):
    if zone:
        query = query.filter(
            (WeatherAlert.zone.is_(None))
            | (func.lower(WeatherAlert.zone) == zone.strip().lower())
        )
    return query
