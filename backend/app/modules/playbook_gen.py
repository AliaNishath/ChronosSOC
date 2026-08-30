"""
Automated Incident Response Playbook Generator
"""
from app.models.siem_models import Alert, IncidentPlaybook

def generate_playbook(alert: Alert) -> IncidentPlaybook:
    ip = alert.source_ip
    category = alert.category

    # Default firewall commands
    firewall_cmds = {
        "iptables": f"sudo iptables -A INPUT -s {ip} -j DROP -m comment --comment 'ChronosSOC auto-block {alert.id}'",
        "ufw": f"sudo ufw deny from {ip} to any comment 'ChronosSOC block {alert.id}'",
        "fail2ban": f"sudo fail2ban-client set sshd banip {ip}",
        "cloudflare_waf": f"curl -X POST https://api.cloudflare.com/client/v4/zones/ZONE_ID/firewall/access_rules/rules -d '{{\"mode\":\"block\",\"configuration\":{{\"target\":\"ip\",\"value\":\"{ip}\"}},\"notes\":\"ChronosSOC Alert {alert.id}\"}}'"
    }

    containment = [
        f"1. Isolate and null-route source IP: {ip} at the edge perimeter/WAF.",
        f"2. Inspect active TCP connections from {ip}: `netstat -antp | grep {ip}` or `ss -tulpn`.",
        "3. Review application logs for session tokens or cookies originating from this IP."
    ]

    remediation = []
    investigation = [
        f"grep -rnw '/var/log/' -e '{ip}'",
        f"sudo journalctl -u nginx --since '1 hour ago' | grep '{ip}'"
    ]

    if category == "SQLi":
        containment.append("4. Check database query logs for unauthorized data exfiltration or table drops.")
        remediation = [
            "1. Migrate vulnerable queries to parameterized prepared statements (PDO / SQLAlchemy).",
            "2. Enforce strict database least-privilege user permissions (deny FILE/EXEC privileges).",
            "3. Deploy Web Application Firewall (WAF) rule blocking SQL meta-characters."
        ]
        investigation.append(f"grep -iE '(union|select|information_schema)' /var/log/nginx/access.log")

    elif category == "Brute Force":
        containment.append(f"4. Temporarily disable password authentication on SSH or reset target user passwords.")
        remediation = [
            "1. Enforce SSH Key-Based Authentication only (set `PasswordAuthentication no` in `/etc/ssh/sshd_config`).",
            "2. Configure Fail2ban or CrowdSec with a 3-strike threshold for 1-hour bans.",
            "3. Enable Multi-Factor Authentication (MFA/Duo) for administrative SSH access."
        ]
        investigation.append(f"grep 'Failed password' /var/log/auth.log | grep '{ip}' | wc -l")

    elif category == "Command Injection":
        containment.append("4. Kill any active child shells or reverse sockets spawned by the web server process (`ps aux | grep www-data`).")
        remediation = [
            "1. Refactor backend code to avoid shell execution functions (`os.system`, `exec()`, `eval()`).",
            "2. Run application inside non-root, read-only Docker container with AppArmor / SELinux restrictions."
        ]
        investigation.append(f"grep -iE '(whoami|cat|curl|id|/bin/sh)' /var/log/nginx/access.log")

    else:
        remediation = [
            "1. Update server dependencies and patches to latest stable release.",
            "2. Restrict internal endpoints with IP allowlisting and HTTP Basic/Bearer Auth."
        ]

    return IncidentPlaybook(
        alert_id=alert.id,
        title=f"Incident Response Playbook: {alert.title}",
        severity=alert.severity,
        attack_vector=category,
        containment_steps=containment,
        remediation_steps=remediation,
        firewall_commands=firewall_cmds,
        investigation_queries=investigation
    )
