"""
Unit tests for ChronosSOC Parser, Correlation Rules, and Playbook Generator
"""
import pytest
from app.modules.log_parser import parse_log_line, parse_nginx_line, parse_auth_line
from app.modules.rule_engine import evaluate_rules
from app.modules.geoip_service import resolve_geoip
from app.modules.playbook_gen import generate_playbook

def test_nginx_log_parsing():
    sample = '185.220.101.5 - - [30/Aug/2026:14:32:10 +0000] "GET /api/v1/users?id=1%20UNION%20SELECT%20null,password%20FROM%20users-- HTTP/1.1" 200 4522 "-" "sqlmap/1.7"'
    entry = parse_nginx_line(sample)
    assert entry is not None
    assert entry.source_ip == "185.220.101.5"
    assert entry.method == "GET"
    assert "UNION SELECT" in entry.uri
    assert entry.user_agent == "sqlmap/1.7"
    assert entry.geo is not None

def test_sqli_rule_detection():
    sample = '185.220.101.5 - - [30/Aug/2026:14:32:10 +0000] "GET /login?user=admin\'%20OR%201=1-- HTTP/1.1" 200 1200 "-" "Mozilla/5.0"'
    entry = parse_log_line(sample, "nginx")
    assert entry is not None
    alert = evaluate_rules(entry)
    assert alert is not None
    assert alert.category == "SQLi"
    assert alert.severity == "CRITICAL"
    assert alert.mitre.technique_id == "T1190"

def test_xss_rule_detection():
    sample = '103.251.167.20 - - [30/Aug/2026:14:32:10 +0000] "GET /search?q=<script>alert(1)</script> HTTP/1.1" 200 500 "-" "Mozilla/5.0"'
    entry = parse_log_line(sample, "nginx")
    assert entry is not None
    alert = evaluate_rules(entry)
    assert alert is not None
    assert alert.category == "XSS"
    assert alert.severity == "HIGH"

def test_geoip_resolution():
    geo = resolve_geoip("185.220.101.5")
    assert geo.country != ""
    assert -90 <= geo.latitude <= 90
    assert -180 <= geo.longitude <= 180

def test_playbook_generation():
    sample = '45.154.255.89 - - [30/Aug/2026:14:32:10 +0000] "GET /cat%20/etc/shadow HTTP/1.1" 200 500 "-" "curl/8.0"'
    entry = parse_log_line(sample, "nginx")
    alert = evaluate_rules(entry)
    assert alert is not None
    playbook = generate_playbook(alert)
    assert playbook.alert_id == alert.id
    assert "iptables" in playbook.firewall_commands
    assert "45.154.255.89" in playbook.firewall_commands["iptables"]
