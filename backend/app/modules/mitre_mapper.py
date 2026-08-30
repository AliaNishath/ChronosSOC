"""
MITRE ATT&CK Enterprise Framework Mapping Engine
"""
from typing import Dict
from app.models.siem_models import MitreTechnique

MITRE_DATABASE: Dict[str, MitreTechnique] = {
    "SQLi": MitreTechnique(
        tactic="Initial Access",
        technique_id="T1190",
        technique_name="Exploit Public-Facing Application",
        description="Adversary manipulated input parameters with SQL syntax to bypass authentication or extract backend database records.",
        matrix_url="https://attack.mitre.org/techniques/T1190/"
    ),
    "XSS": MitreTechnique(
        tactic="Execution",
        technique_id="T1059.007",
        technique_name="JavaScript Injection / Stored XSS",
        description="Adversary injected client-side script payloads to execute in victim browsers, hijack sessions, or deface portal.",
        matrix_url="https://attack.mitre.org/techniques/T1059/007/"
    ),
    "Brute Force": MitreTechnique(
        tactic="Credential Access",
        technique_id="T1110.001",
        technique_name="Password Guessing / Credential Stuffing",
        description="Adversary repeatedly attempted authentication with wordlists or common usernames across SSH/Web login interfaces.",
        matrix_url="https://attack.mitre.org/techniques/T1110/001/"
    ),
    "Command Injection": MitreTechnique(
        tactic="Execution",
        technique_id="T1059.004",
        technique_name="Unix Shell Execution",
        description="Adversary injected arbitrary operating system commands into web application parameters to gain shell access.",
        matrix_url="https://attack.mitre.org/techniques/T1059/004/"
    ),
    "Path Traversal": MitreTechnique(
        tactic="Discovery",
        technique_id="T1083",
        technique_name="File and Directory Discovery",
        description="Adversary used directory traversal sequences (../) to access restricted server configuration files (/etc/passwd).",
        matrix_url="https://attack.mitre.org/techniques/T1083/"
    ),
    "Scanner": MitreTechnique(
        tactic="Reconnaissance",
        technique_id="T1595.002",
        technique_name="Vulnerability Scanning",
        description="Automated reconnaissance tooling (sqlmap, nikto, masscan) detected probing server for known CVEs.",
        matrix_url="https://attack.mitre.org/techniques/T1595/002/"
    ),
    "Sensitive File Probe": MitreTechnique(
        tactic="Reconnaissance",
        technique_id="T1592.002",
        technique_name="Software Asset & Secret Identification",
        description="Adversary scanned for exposed environment files (.env, .git/config, wp-config.php) to discover hardcoded API keys.",
        matrix_url="https://attack.mitre.org/techniques/T1592/002/"
    ),
}

def map_to_mitre(category: str) -> MitreTechnique:
    return MITRE_DATABASE.get(
        category,
        MitreTechnique(
            tactic="Impact",
            technique_id="T1499",
            technique_name="Endpoint Denial of Service / Anomaly",
            description="Suspicious anomalous traffic pattern detected across network perimeter.",
            matrix_url="https://attack.mitre.org/techniques/T1499/"
        )
    )
