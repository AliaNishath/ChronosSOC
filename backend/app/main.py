"""
ChronosSOC FastAPI Backend Application & SIEM Streaming Server
"""
import asyncio
import json
import os
import io
import csv
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Response, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, PlainTextResponse
from typing import Dict, Any, List

from app.core.config import settings
from app.models.siem_models import IngestRequest, ThreatStats, Alert
from app.services.siem_orchestrator import (
    LOGS_STORE, ALERTS_STORE, ACTIVE_QUEUES,
    process_log_entry, get_threat_stats, update_alert_status, get_alert_by_id
)
from app.services.log_simulator import run_simulation_loop, toggle_simulator, SIMULATOR_RUNNING
from app.modules.playbook_gen import generate_playbook

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start live attack simulation background task
    sim_task = asyncio.create_task(run_simulation_loop())
    yield
    sim_task.cancel()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Real-Time Mini-SIEM & Threat Hunting Engine",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
async def health_check():
    return {
        "status": "online",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "simulator_active": SIMULATOR_RUNNING
    }

@app.get("/api/stats")
async def get_stats():
    return get_threat_stats()

@app.get("/api/alerts")
async def list_alerts(limit: int = 50, category: str = None, severity: str = None):
    alerts = list(ALERTS_STORE)
    if category:
        alerts = [a for a in alerts if a.category.lower() == category.lower()]
    if severity:
        alerts = [a for a in alerts if a.severity.lower() == severity.lower()]
    return alerts[:limit]

@app.get("/api/logs")
async def list_logs(limit: int = 100):
    return list(LOGS_STORE)[:limit]

@app.get("/api/stream")
async def stream_siem_events():
    queue = asyncio.Queue()
    ACTIVE_QUEUES.append(queue)

    async def event_generator():
        try:
            # Yield initial snapshot stats
            initial_stats = get_threat_stats().dict()
            yield f"event: stats\ndata: {json.dumps(initial_stats)}\n\n"

            while True:
                msg = await queue.get()
                event_type = msg.get("event", "message")
                data_payload = json.dumps(msg.get("data", {}))
                yield f"event: {event_type}\ndata: {data_payload}\n\n"
        except asyncio.CancelledError:
            pass
        finally:
            if queue in ACTIVE_QUEUES:
                ACTIVE_QUEUES.remove(queue)

    return StreamingResponse(event_generator(), media_type="text/event-stream")

@app.post("/api/logs/ingest")
async def ingest_logs(req: IngestRequest):
    lines = [line.strip() for line in req.raw_logs.split("\n") if line.strip()]
    processed_count = 0
    alerts_triggered = 0
    initial_alert_count = len(ALERTS_STORE)

    for line in lines:
        entry = await process_log_entry(line, req.log_format)
        if entry:
            processed_count += 1

    alerts_triggered = max(0, len(ALERTS_STORE) - initial_alert_count)
    return {
        "status": "success",
        "processed_lines": processed_count,
        "alerts_triggered": alerts_triggered
    }

@app.post("/api/alerts/{alert_id}/status")
async def change_alert_status(alert_id: str, payload: Dict[str, str] = Body(...)):
    new_status = payload.get("status", "mitigated")
    success = update_alert_status(alert_id, new_status)
    if not success:
        raise HTTPException(status_code=404, detail="Alert not found.")
    return {"status": "updated", "alert_id": alert_id, "new_status": new_status}

@app.get("/api/playbook/{alert_id}")
async def get_incident_playbook(alert_id: str):
    alert = get_alert_by_id(alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")
    return generate_playbook(alert)

@app.post("/api/simulator/toggle")
async def toggle_sim(payload: Dict[str, bool] = Body(...)):
    enabled = payload.get("enabled", True)
    state = toggle_simulator(enabled)
    return {"simulator_active": state}

@app.get("/api/export")
async def export_alerts(format: str = "json"):
    alerts = list(ALERTS_STORE)
    if format.lower() == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Alert ID", "Timestamp", "Severity", "Title", "Category", "Source IP", "Target", "Status", "MITRE Technique"])
        for a in alerts:
            writer.writerow([
                a.id, a.timestamp, a.severity, a.title, a.category,
                a.source_ip, a.target, a.status, f"{a.mitre.technique_id} - {a.mitre.technique_name}"
            ])
        return Response(
            content=output.getvalue(),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=chronossoc_alerts.csv"}
        )
    return alerts

# Production SPA Fallback for Single-Container Deployment
frontend_dist = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "frontend", "dist")
if not os.path.exists(frontend_dist):
    frontend_dist = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "static")

if os.path.exists(frontend_dist):
    from fastapi.staticfiles import StaticFiles
    from fastapi.responses import FileResponse

    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API route not found.")
        file_path = os.path.join(frontend_dist, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_dist, "index.html"))
