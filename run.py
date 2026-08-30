"""
ChronosSOC Unified Process Runner
Launches both FastAPI Backend (port 8000) and Vite Frontend (port 5173).
"""
import subprocess
import sys
import os
import time

def main():
    root_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(root_dir, "backend")
    frontend_dir = os.path.join(root_dir, "frontend")

    print("\n" + "="*60)
    print("  🛡️  CHRONOSSOC — REAL-TIME SIEM & THREAT HUNTING ENGINE")
    print("="*60 + "\n")

    # 1. Start Backend with Uvicorn
    print("[*] Starting FastAPI Backend on http://127.0.0.1:8000 ...")
    backend_cmd = [
        sys.executable, "-m", "uvicorn", "app.main:app",
        "--host", "127.0.0.1", "--port", "8000", "--reload"
    ]
    backend_proc = subprocess.Popen(backend_cmd, cwd=backend_dir)

    time.sleep(1.5)

    # 2. Start Frontend with Vite
    print("[*] Starting Vite Frontend on http://localhost:5173 ...")
    npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
    frontend_cmd = [npm_cmd, "run", "dev"]

    try:
        frontend_proc = subprocess.Popen(frontend_cmd, cwd=frontend_dir)
    except FileNotFoundError:
        print("[!] Warning: npm not found. Please run 'npm run dev' inside frontend/ directory.")
        frontend_proc = None

    print("\n[✓] ChronosSOC is active!")
    print("    - SOC Console:   http://localhost:5173")
    print("    - API Telemetry: http://127.0.0.1:8000/docs")
    print("    - Press Ctrl+C to terminate both servers.\n")

    try:
        if frontend_proc:
            frontend_proc.wait()
        backend_proc.wait()
    except KeyboardInterrupt:
        print("\n[*] Stopping ChronosSOC processes...")
        backend_proc.terminate()
        if frontend_proc:
            frontend_proc.terminate()
        print("[✓] Shutdown complete.")

if __name__ == "__main__":
    main()
