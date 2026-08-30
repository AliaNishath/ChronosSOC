"""
SIEM Rule Correlation and Threat Detection Engine
"""
import re
import uuid
import time
from datetime import datetime
from typing import Optional, List, Dict
from app.models.siem_models import LogEntry, Alert
from app.modules.mitre_mapper import map_to_mitre
from app.core.config import settings

# In-memory tracker for brute-force sliding time windows { "ip": [timestamp1, timestamp2, ...] }
BRUTE_FORCE_TRACKER: Dict[str, List[float]] = {}

# Regular expression signatures for malicious request payloads
RULES = [
    {
        "category": "SQLi",
        "severity": "CRITICAL",
        "title": "SQL Injection Attempt (SQLi)",
        "pattern": re.compile(
            r"(?i)(\b(union(\s+all)?\s+select|select\s+.*\s+from|insert\s+into|information_schema|waitfor\s+delay|sleep\s*\(\d+\)|benchmark\s*\(\d+)|('|\%27)\s*or\s+.*=.*|(--|\#|\/\*))",
            re.IGNORECASE
        ),
        "target_field": "uri",
        "description": "SQL injection syntax was detected in request URI/parameters attempting unauthorized database execution."
    },
    {
        "category": "XSS",
        "severity": "HIGH",
        "title": "Cross-Site Scripting (XSS) Payload",
        "pattern": re.compile(
            r"(?i)(<script.*?>|javascript:|onload\s*=|onerror\s*=|alert\(|<svg/onload|<img\s+src=x)",
            re.IGNORECASE
        ),
        "target_field": "uri",
        "description": "Cross-Site Scripting (XSS) script tag or event handler was detected in the request parameter."
    },
    {
        "category": "Path Traversal",
        "severity": "HIGH",
        "title": "Directory / Path Traversal Attempt",
        "pattern": re.compile(
            r"(\.\./|\.\.\\|\%2e\%2e\%2f|\%2e\%2e/|/etc/passwd|/windows/win\.ini|boot\.ini)",
            re.IGNORECASE
        ),
        "target_field": "uri",
        "description": "Directory traversal sequence detected attempting to escape web root to access system files."
    },
    {
        "category": "Command Injection",
        "severity": "CRITICAL",
        "title": "OS Command Injection Attempt",
        "pattern": re.compile(
            r"(;|\&|\|)\s*(whoami|cat\s+/etc/shadow|id|uname\s+-a|curl\s+.*\s*\|\s*bash|/bin/sh|powershell|cmd\.exe)",
            re.IGNORECASE
        ),
        "target_field": "uri",
        "description": "Arbitrary OS shell command delimiters and binary execution detected in input parameter."
    },
    {
        "category": "Scanner",
        "severity": "MEDIUM",
        "title": "Automated Vulnerability Scanner Probe",
        "pattern": re.compile(
            r"(?i)(sqlmap|nikto|masscan|gobuster|dirbuster|nmap|acunetix|nessus|zgrab|curl/|python-requests)",
            re.IGNORECASE
        ),
        "target_field": "user_agent",
        "description": "Known offensive reconnaissance tool or automated scanner User-Agent string identified."
    },
    {
        "category": "Sensitive File Probe",
        "severity": "HIGH",
        "title": "Exposed Secrets / Config File Probing",
        "pattern": re.compile(
            r"(?i)(\.env|\.git/(HEAD|config)|\.aws/credentials|wp-config\.php|phpmyadmin|actuator/health|web\.config|server-status)",
            re.IGNORECASE
        ),
        "target_field": "uri",
        "description": "Adversary probed for sensitive configuration files containing database credentials or source code."
    }
]

def evaluate_rules(entry: LogEntry) -> Optional[Alert]:
    now_ts = time.time()
    source_ip = entry.source_ip

    # 1. Evaluate SSH / Auth Log Brute Force (Sliding Window)
    if entry.log_type == "auth_log" and entry.status_code == 401:
        if source_ip not in BRUTE_FORCE_TRACKER:
            BRUTE_FORCE_TRACKER[source_ip] = []
        
        # Clean older timestamps outside window
        BRUTE_FORCE_TRACKER[source_ip] = [
            t for t in BRUTE_FORCE_TRACKER[source_ip]
            if now_ts - t <= settings.BRUTE_FORCE_WINDOW_SECONDS
        ]
        BRUTE_FORCE_TRACKER[source_ip].append(now_ts)

        count = len(BRUTE_FORCE_TRACKER[source_ip])
        if count >= settings.BRUTE_FORCE_THRESHOLD:
            # Trigger Brute-Force Alert
            alert_id = str(uuid.uuid4())[:8]
            return Alert(
                id=alert_id,
                timestamp=datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
                title=f"SSH Credential Brute-Force ({count} Failed Attempts)",
                severity="CRITICAL" if count >= 8 else "HIGH",
                source_ip=source_ip,
                target=f"SSH Daemon (Port 22)",
                category="Brute Force",
                description=f"Rapid authentication failures ({count} attempts in <60s) for user '{entry.username or 'admin'}'.",
                evidence=entry.raw_message,
                status="open",
                mitre=map_to_mitre("Brute Force"),
                geo=entry.geo,
                playbook_id=alert_id
            )

    # 2. Evaluate Signature-based Web Rules
    for rule in RULES:
        field_val = getattr(entry, rule["target_field"], "")
        if field_val and rule["pattern"].search(field_val):
            alert_id = str(uuid.uuid4())[:8]
            cat = rule["category"]
            return Alert(
                id=alert_id,
                timestamp=datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
                title=rule["title"],
                severity=rule["severity"],
                source_ip=source_ip,
                target=f"{entry.method or 'GET'} {entry.uri or '/'}",
                category=cat,
                description=rule["description"],
                evidence=f"Matched: {field_val} in [{entry.raw_message}]",
                status="open",
                mitre=map_to_mitre(cat),
                geo=entry.geo,
                playbook_id=alert_id
            )

    return None
