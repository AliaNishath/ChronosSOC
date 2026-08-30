"""
Pydantic Data Models for ChronosSOC SIEM
"""
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from datetime import datetime

class GeoLocation(BaseModel):
    ip: str
    country: str
    country_code: str
    city: str
    latitude: float
    longitude: float
    asn: Optional[str] = None

class MitreTechnique(BaseModel):
    tactic: str           # e.g., "Initial Access", "Credential Access"
    technique_id: str     # e.g., "T1190", "T1110"
    technique_name: str   # e.g., "Exploit Public-Facing Application"
    description: str
    matrix_url: str

class LogEntry(BaseModel):
    id: str
    timestamp: str
    source_ip: str
    dest_ip: str = "10.0.0.1"
    log_type: str        # "nginx_access", "auth_log", "syslog", "waf"
    raw_message: str
    method: Optional[str] = None
    uri: Optional[str] = None
    status_code: Optional[int] = None
    user_agent: Optional[str] = None
    username: Optional[str] = None
    geo: Optional[GeoLocation] = None

class Alert(BaseModel):
    id: str
    timestamp: str
    title: str
    severity: str        # "CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"
    source_ip: str
    target: str
    category: str        # "SQLi", "XSS", "Brute Force", "Path Traversal", "Scanner", "Command Injection"
    description: str
    evidence: str
    status: str = "open" # "open", "investigating", "mitigated", "false_positive"
    mitre: MitreTechnique
    geo: Optional[GeoLocation] = None
    playbook_id: Optional[str] = None

class IncidentPlaybook(BaseModel):
    alert_id: str
    title: str
    severity: str
    attack_vector: str
    containment_steps: List[str]
    remediation_steps: List[str]
    firewall_commands: Dict[str, str] # {"iptables": "...", "ufw": "...", "cloudflare": "..."}
    investigation_queries: List[str]

class ThreatStats(BaseModel):
    total_events: int = 0
    active_incidents: int = 0
    critical_alerts: int = 0
    high_alerts: int = 0
    mitigated_count: int = 0
    events_per_second: float = 0.0
    threat_level: str = "ELEVATED" # "NORMAL", "GUARDED", "ELEVATED", "HIGH", "SEVERE"
    top_attackers: List[Dict[str, Any]] = []
    top_vectors: List[Dict[str, Any]] = []
    top_countries: List[Dict[str, Any]] = []
    hourly_volume: List[Dict[str, Any]] = []

class IngestRequest(BaseModel):
    raw_logs: str
    log_format: str = "auto" # "auto", "nginx", "apache", "auth", "json"
