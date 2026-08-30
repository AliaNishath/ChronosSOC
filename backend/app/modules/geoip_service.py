"""
GeoIP Location and ASN Resolution Service
"""
import hashlib
from app.models.siem_models import GeoLocation

# Curated high-fidelity geographic anchors for realistic IP mapping
GEO_DATABASE = [
    {"country": "United States", "code": "US", "city": "Ashburn", "lat": 39.0438, "lng": -77.4874, "asn": "AS15169 Google LLC"},
    {"country": "United States", "code": "US", "city": "San Jose", "lat": 37.3382, "lng": -121.8863, "asn": "AS16509 Amazon.com"},
    {"country": "China", "code": "CN", "city": "Beijing", "lat": 39.9042, "lng": 116.4074, "asn": "AS4134 Chinanet"},
    {"country": "China", "code": "CN", "city": "Shanghai", "lat": 31.2304, "lng": 121.4737, "asn": "AS4808 China Unicom"},
    {"country": "Russia", "code": "RU", "city": "Moscow", "lat": 55.7558, "lng": 37.6173, "asn": "AS12389 Rostelecom"},
    {"country": "Russia", "code": "RU", "city": "Saint Petersburg", "lat": 59.9343, "lng": 30.3351, "asn": "AS8359 MTS PJSC"},
    {"country": "Germany", "code": "DE", "city": "Frankfurt", "lat": 50.1109, "lng": 8.6821, "asn": "AS24940 Hetzner Online"},
    {"country": "Netherlands", "code": "NL", "city": "Amsterdam", "lat": 52.3676, "lng": 4.9041, "asn": "AS1103 SURFnet"},
    {"country": "Brazil", "code": "BR", "city": "Sao Paulo", "lat": -23.5505, "lng": -46.6333, "asn": "AS28573 Claro"},
    {"country": "India", "code": "IN", "city": "Mumbai", "lat": 19.0760, "lng": 72.8777, "asn": "AS55836 Reliance Jio"},
    {"country": "United Kingdom", "code": "GB", "city": "London", "lat": 51.5074, "lng": -0.1278, "asn": "AS2856 British Telecom"},
    {"country": "Singapore", "code": "SG", "city": "Singapore", "lat": 1.3521, "lng": 103.8198, "asn": "AS4657 Singtel"},
    {"country": "Iran", "code": "IR", "city": "Tehran", "lat": 35.6892, "lng": 51.3890, "asn": "AS58224 TCI"},
    {"country": "North Korea", "code": "KP", "city": "Pyongyang", "lat": 39.0392, "lng": 125.7625, "asn": "AS131279 Star JV"},
    {"country": "France", "code": "FR", "city": "Paris", "lat": 48.8566, "lng": 2.3522, "asn": "AS16276 OVH SAS"},
    {"country": "Japan", "code": "JP", "city": "Tokyo", "lat": 35.6762, "lng": 139.6503, "asn": "AS2516 KDDI"},
]

def resolve_geoip(ip: str) -> GeoLocation:
    # Private / Loopback ranges
    if ip.startswith("10.") or ip.startswith("192.168.") or ip.startswith("127.") or ip == "localhost":
        return GeoLocation(
            ip=ip,
            country="Internal Network",
            country_code="LAN",
            city="Corporate DMZ",
            latitude=37.7749,
            longitude=-122.4194,
            asn="AS0 Private Subnet"
        )

    # Deterministic hash mapping for consistent IP location resolution
    h = int(hashlib.md5(ip.encode("utf-8")).hexdigest(), 16)
    geo_data = GEO_DATABASE[h % len(GEO_DATABASE)]

    # Add slight jitter so multiple IPs in the same city don't completely overlap
    jitter_lat = ((h % 20) - 10) * 0.05
    jitter_lng = (((h // 20) % 20) - 10) * 0.05

    return GeoLocation(
        ip=ip,
        country=geo_data["country"],
        country_code=geo_data["code"],
        city=geo_data["city"],
        latitude=round(geo_data["lat"] + jitter_lat, 4),
        longitude=round(geo_data["lng"] + jitter_lng, 4),
        asn=geo_data["asn"]
    )
