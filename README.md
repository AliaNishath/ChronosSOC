<div align="center">

# ⚡ ChronosSOC
### Real-Time Mini-SIEM & Autonomous Threat Hunting Dashboard

[![Python Version](https://img.shields.io/badge/python-3.10%2B-blue?logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://reactjs.org)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![MITRE ATT&CK](https://img.shields.io/badge/MITRE-v14.1-red)](https://attack.mitre.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**A high-performance Security Information and Event Management (SIEM) platform with live log parsing, Sigma-style correlation rules, MITRE ATT&CK mapping, interactive GeoIP world attack vectors, and automated incident containment playbooks.**

[Features](#-key-features) • [Architecture](#-architecture) • [MITRE Mapping](#-mitre-attck-matrix) • [Installation](#-installation) • [Deployment](#-cloud-deployment) • [License](#-license)

</div>

---

## 📖 Overview

**ChronosSOC** is a Blue Team / SOC Analyst platform engineered to process, normalize, and correlate security logs in real time. It detects cyber threats—including **SQL Injection (SQLi)**, **Cross-Site Scripting (XSS)**, **SSH Brute-Force**, **Directory Traversal**, **Remote Command Injection**, and **Malicious Scanners**—and streams actionable telemetry to an interactive SOC Command Center.

ChronosSOC features an automated background cyber attack traffic simulator, enabling instant live demonstrations for security portfolios, interviews, and lab evaluations.

---

## ⚡ Key Features

- **🗺️ Interactive GeoIP World Attack Map**: Visualizes real-time cyber attacks with pulsing beacons, curved vector arcs, and country telemetry.
- **🎯 MITRE ATT&CK® Enterprise Correlation**: Automatically links security alerts to MITRE tactics (*Initial Access, Execution, Credential Access, Discovery, Reconnaissance*).
- **📋 Automated Incident Response Playbooks**: Generates 1-click containment commands (`iptables -A INPUT -s <IP> -j DROP`, `ufw deny`, `fail2ban`, Cloudflare WAF).
- **🔴 High-Speed Multi-Format Log Ingestion**: Ingests Nginx/Apache Combined Access Logs, Linux `/var/log/auth.log` (SSH brute force), and Syslog records.
- **⚡ Live Server-Sent Events (SSE) Stream**: Low-latency log and alert streaming directly to the browser console.
- **📊 Threat Intelligence & Analytics**: Displays Events Per Second (EPS), DEFCON threat level, top attacker IPs, and vector breakdown charts.
- **🎮 Autonomous Live Attack Simulator**: Built-in multi-vector cyber attack traffic generator for portfolio demos.

---

## 🏗️ Architecture

```mermaid
graph TD
    Sensor[Log Ingestion / Live Attack Simulator] -->|Raw Logs| Parser[High-Speed Regex Log Parser]
    Parser -->|Structured LogEntry| GeoIP[GeoIP & ASN Resolution Engine]
    GeoIP --> RuleEngine[Sigma-Style Correlation Engine]
    
    subgraph Threat Detection
        RuleEngine -->|SQLi / XSS / Traversal| Mitre[MITRE ATT&CK Mapping]
        RuleEngine -->|Sliding Window Failed Logins| BruteForce[SSH Brute-Force Tracker]
    end

    Mitre --> Alert[Structured Alert & Severity Scoring]
    BruteForce --> Alert
    Alert --> Playbook[Incident Response Playbook Generator]
    Alert --> SSE[SSE Broadcast Channel]

    SSE -->|Live Telemetry| Frontend[React + Tailwind SOC Command Center]
```

---

## 🎯 MITRE ATT&CK Matrix Mapping

| Threat Category | MITRE Tactic | Technique ID | Technique Name |
| :--- | :--- | :--- | :--- |
| **SQL Injection (SQLi)** | Initial Access | `T1190` | Exploit Public-Facing Application |
| **Cross-Site Scripting (XSS)** | Execution | `T1059.007` | JavaScript Injection / Stored XSS |
| **SSH Brute-Force** | Credential Access | `T1110.001` | Password Guessing / Credential Stuffing |
| **OS Command Injection** | Execution | `T1059.004` | Unix Shell Execution |
| **Directory Traversal** | Discovery | `T1083` | File and Directory Discovery |
| **Automated Recon / Scanners** | Reconnaissance | `T1595.002` | Vulnerability Scanning (sqlmap, nikto) |
| **Exposed Secret Probing** | Reconnaissance | `T1592.002` | Software Asset & Secret Identification (.env, .git) |

---

## 🚀 Installation & Quickstart

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** & **npm**

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/ChronosSOC.git
cd ChronosSOC
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

### 4. Run Both Services
From the root directory:
```bash
python run.py
```
*(Or double-click `start.bat` on Windows)*

Access the SOC Command Center:
- **SOC Dashboard**: `http://localhost:5173`
- **FastAPI Telemetry Docs**: `http://127.0.0.1:8000/docs`

---

## ☁️ Cloud Deployment (Render / Docker)

ChronosSOC includes pre-configured **`Dockerfile`**, **`docker-compose.yml`**, and **`render.yaml`** for 1-click cloud deployment:

### Free 1-Click Deploy on Render:
1. Push to GitHub:
   ```bash
   git init && git add . && git commit -m "feat: initial release"
   git push -u origin main
   ```
2. Go to **[Render Dashboard](https://dashboard.render.com)** ➔ **New Web Service** ➔ Select repository.
3. Set **Environment** to `Docker` and click **Deploy**.

---

## 🧪 Automated Tests

Run backend unit tests:
```bash
cd backend
pytest tests/
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE) — see the LICENSE file for details.

---

## 👩‍💻 Author

**Alia Nishath**  
*Cybersecurity Portfolio Project*
