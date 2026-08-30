"""
High-Speed Structured Log Parser Engine
"""
import re
import uuid
from datetime import datetime
from typing import Optional, List
from app.models.siem_models import LogEntry
from app.modules.geoip_service import resolve_geoip

# Combined Log Format Regex (Apache/Nginx)
# 192.168.1.10 - - [30/Aug/2026:14:32:10 +0000] "GET /admin/login.php HTTP/1.1" 200 4522 "http://..." "Mozilla/5.0..."
NGINX_REGEX = re.compile(
    r'^(?P<ip>\S+)\s+\S+\s+\S+\s+\[(?P<time>[^\]]+)\]\s+"(?P<method>\S+)\s+(?P<uri>\S+)\s+[A-Z0-9/\.]+"\s+(?P<status>\d{3})\s+(?P<bytes>\S+)(?:\s+"(?P<referer>[^"]*)"\s+"(?P<user_agent>[^"]*)")?'
)

# Linux SSH Auth Log Regex
# Aug 30 14:32:10 web-srv-01 sshd[12345]: Failed password for invalid user admin from 185.220.101.5 port 44321 ssh2
# Aug 30 14:32:15 web-srv-01 sshd[12346]: Accepted password for root from 10.0.0.50 port 51234 ssh2
AUTH_LOG_REGEX = re.compile(
    r'^(?P<month>\w{3})\s+(?P<day>\d+)\s+(?P<time>\d{2}:\d{2}:\d{2})\s+(?P<host>\S+)\s+sshd\[\d+\]:\s+(?P<action>Failed|Accepted)\s+password\s+(?:for\s+(?:invalid\s+user\s+)?(?P<user>\S+))\s+from\s+(?P<ip>\S+)'
)

def parse_nginx_line(line: str) -> Optional[LogEntry]:
    match = NGINX_REGEX.match(line.strip())
    if not match:
        return None
    
    data = match.groupdict()
    ip = data["ip"]
    return LogEntry(
        id=str(uuid.uuid4())[:8],
        timestamp=datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
        source_ip=ip,
        log_type="nginx_access",
        raw_message=line.strip(),
        method=data.get("method"),
        uri=data.get("uri"),
        status_code=int(data["status"]) if data.get("status") else 200,
        user_agent=data.get("user_agent", "Unknown"),
        geo=resolve_geoip(ip)
    )

def parse_auth_line(line: str) -> Optional[LogEntry]:
    match = AUTH_LOG_REGEX.match(line.strip())
    if not match:
        return None
    
    data = match.groupdict()
    ip = data["ip"]
    user = data.get("user", "unknown")
    action = data.get("action", "Failed")
    
    return LogEntry(
        id=str(uuid.uuid4())[:8],
        timestamp=datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
        source_ip=ip,
        log_type="auth_log",
        raw_message=line.strip(),
        username=user,
        method="SSH",
        uri=f"ssh:{action.lower()}",
        status_code=401 if action == "Failed" else 200,
        geo=resolve_geoip(ip)
    )

def parse_generic_line(line: str) -> LogEntry:
    # Try extracting IP address from string
    ip_match = re.search(r'\b(?:\d{1,3}\.){3}\d{1,3}\b', line)
    ip = ip_match.group(0) if ip_match else "127.0.0.1"

    return LogEntry(
        id=str(uuid.uuid4())[:8],
        timestamp=datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"),
        source_ip=ip,
        log_type="syslog",
        raw_message=line.strip(),
        geo=resolve_geoip(ip)
    )

def parse_log_line(line: str, format_hint: str = "auto") -> Optional[LogEntry]:
    line = line.strip()
    if not line:
        return None

    if format_hint in ["auto", "nginx", "apache"]:
        entry = parse_nginx_line(line)
        if entry:
            return entry

    if format_hint in ["auto", "auth"]:
        entry = parse_auth_line(line)
        if entry:
            return entry

    return parse_generic_line(line)
