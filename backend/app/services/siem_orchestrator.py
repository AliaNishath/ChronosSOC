"""
ChronosSOC In-Memory Orchestrator & Event Telemetry Engine
"""
import asyncio
import time
from datetime import datetime
from typing import List, Dict, Any, Optional
from collections import Counter, deque

from app.core.config import settings
from app.models.siem_models import LogEntry, Alert, ThreatStats
from app.modules.log_parser import parse_log_line
from app.modules.rule_engine import evaluate_rules

# In-memory storage buffers
LOGS_STORE: deque = deque(maxlen=settings.MAX_LOG_HISTORY)
ALERTS_STORE: deque = deque(maxlen=settings.MAX_ALERTS_HISTORY)
ACTIVE_QUEUES: List[asyncio.Queue] = []

# Event counters for EPS (events per second) calculation
EVENT_TIMESTAMPS: deque = deque(maxlen=100)

async def broadcast_siem_event(event_type: str, data: Dict[str, Any]):
    message = {
        "event": event_type,
        "data": data,
        "timestamp": datetime.utcnow().isoformat()
    }
    dead_queues = []
    for q in ACTIVE_QUEUES:
        try:
            await q.put(message)
        except Exception:
            dead_queues.append(q)
    
    for dq in dead_queues:
        if dq in ACTIVE_QUEUES:
            ACTIVE_QUEUES.remove(dq)

async def process_log_entry(raw_line: str, format_hint: str = "auto") -> Optional[LogEntry]:
    entry = parse_log_line(raw_line, format_hint)
    if not entry:
        return None

    now = time.time()
    EVENT_TIMESTAMPS.append(now)
    LOGS_STORE.appendleft(entry)

    # Broadcast log event to live terminal
    await broadcast_siem_event("log", entry.dict())

    # Evaluate detection rules
    alert = evaluate_rules(entry)
    if alert:
        ALERTS_STORE.appendleft(alert)
        await broadcast_siem_event("alert", alert.dict())

    return entry

def get_threat_stats() -> ThreatStats:
    now = time.time()
    recent_events = [t for t in EVENT_TIMESTAMPS if now - t <= 10]
    eps = round(len(recent_events) / 10.0, 1)

    total_events = len(LOGS_STORE)
    alerts_list = list(ALERTS_STORE)
    
    active_incidents = len([a for a in alerts_list if a.status in ["open", "investigating"]])
    critical_alerts = len([a for a in alerts_list if a.severity == "CRITICAL"])
    high_alerts = len([a for a in alerts_list if a.severity == "HIGH"])
    mitigated = len([a for a in alerts_list if a.status == "mitigated"])

    # Determine Threat Level
    if critical_alerts >= 5 or active_incidents >= 10:
        threat_level = "SEVERE"
    elif critical_alerts >= 2 or high_alerts >= 5:
        threat_level = "HIGH"
    elif active_incidents >= 3:
        threat_level = "ELEVATED"
    elif active_incidents >= 1:
        threat_level = "GUARDED"
    else:
        threat_level = "NORMAL"

    # Top Attacker IPs
    ip_counter = Counter([a.source_ip for a in alerts_list])
    top_attackers = [
        {"ip": ip, "count": count, "geo": next((a.geo.dict() for a in alerts_list if a.source_ip == ip and a.geo), None)}
        for ip, count in ip_counter.most_common(5)
    ]

    # Top Attack Categories
    cat_counter = Counter([a.category for a in alerts_list])
    top_vectors = [{"category": cat, "count": count} for cat, count in cat_counter.most_common(5)]

    # Top Attacker Countries
    country_counter = Counter([a.geo.country for a in alerts_list if a.geo])
    top_countries = [{"country": c, "count": count} for c, count in country_counter.most_common(5)]

    return ThreatStats(
        total_events=total_events,
        active_incidents=active_incidents,
        critical_alerts=critical_alerts,
        high_alerts=high_alerts,
        mitigated_count=mitigated,
        events_per_second=eps,
        threat_level=threat_level,
        top_attackers=top_attackers,
        top_vectors=top_vectors,
        top_countries=top_countries
    )

def update_alert_status(alert_id: str, new_status: str) -> bool:
    for a in ALERTS_STORE:
        if a.id == alert_id:
            a.status = new_status
            return True
    return False

def get_alert_by_id(alert_id: str) -> Optional[Alert]:
    for a in ALERTS_STORE:
        if a.id == alert_id:
            return a
    return None
