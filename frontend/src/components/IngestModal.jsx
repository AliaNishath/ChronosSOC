import React, { useState } from 'react';
import { Upload, X, Check, FileText, AlertCircle } from 'lucide-react';
import { ingestLogs } from '../services/api';

const SAMPLE_LOGS = `185.220.101.5 - - [30/Aug/2026:14:32:10 +0000] "GET /api/v1/users?id=1%20UNION%20SELECT%20null,password%20FROM%20users-- HTTP/1.1" 200 4522 "-" "sqlmap/1.7"
103.251.167.20 - - [30/Aug/2026:14:32:12 +0000] "GET /search?q=<script>alert(document.cookie)</script> HTTP/1.1" 200 1204 "-" "Mozilla/5.0"
45.154.255.89 - - [30/Aug/2026:14:32:15 +0000] "GET /download?file=../../../../etc/passwd HTTP/1.1" 200 1850 "-" "Nikto/2.1.6"
Aug 30 14:32:20 web-01 sshd[12345]: Failed password for invalid user root from 91.240.118.150 port 44321 ssh2
Aug 30 14:32:21 web-01 sshd[12346]: Failed password for invalid user admin from 91.240.118.150 port 44322 ssh2
Aug 30 14:32:22 web-01 sshd[12347]: Failed password for invalid user test from 91.240.118.150 port 44323 ssh2
Aug 30 14:32:23 web-01 sshd[12348]: Failed password for invalid user deploy from 91.240.118.150 port 44324 ssh2`;

export default function IngestModal({ isOpen, onClose, onIngested }) {
  const [logText, setLogText] = useState('');
  const [logFormat, setLogFormat] = useState('auto');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  if (!isOpen) return null;

  const handleIngest = async (e) => {
    e.preventDefault();
    if (!logText.trim()) return;

    setLoading(true);
    setResult(null);
    try {
      const res = await ingestLogs(logText.trim(), logFormat);
      setResult(res);
      if (onIngested) onIngested();
    } catch (err) {
      setResult({ error: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = () => {
    setLogText(SAMPLE_LOGS);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in font-mono-code text-xs">
      <div className="bg-soc-panel border border-soc-panelBorder rounded-xl max-w-xl w-full p-5 shadow-2xl space-y-4 relative">
        
        {/* Title */}
        <div className="flex items-center justify-between pb-3 border-b border-soc-panelBorder">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-soc-cyan" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Ingest Custom Server Logs
            </h3>
          </div>
          <button onClick={onClose} className="text-soc-textMuted hover:text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleIngest} className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-soc-textMuted">Paste Raw Log Lines (Nginx, Apache, Auth.log, Syslog):</label>
            <button
              type="button"
              onClick={handleLoadSample}
              className="text-soc-cyan hover:underline text-[11px]"
            >
              Insert Multi-Vector Attack Sample
            </button>
          </div>

          <textarea
            value={logText}
            onChange={(e) => setLogText(e.target.value)}
            rows={8}
            placeholder="Paste your server log records here..."
            className="w-full bg-soc-bg border border-soc-panelBorder rounded-lg p-3 text-soc-textBright font-mono-code text-[11px] placeholder-soc-textMuted focus:outline-none focus:border-soc-cyan transition resize-none"
          />

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <span className="text-soc-textMuted">Parser Format:</span>
              <select
                value={logFormat}
                onChange={(e) => setLogFormat(e.target.value)}
                className="bg-soc-bg border border-soc-panelBorder rounded px-2 py-1 text-soc-textBright focus:outline-none"
              >
                <option value="auto">Auto-Detect</option>
                <option value="nginx">Nginx / Apache</option>
                <option value="auth">SSH Auth Log</option>
                <option value="json">JSON Log</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !logText.trim()}
              className="px-5 py-2 rounded-lg bg-soc-cyan text-black font-bold hover:bg-cyan-300 disabled:opacity-50 transition shadow-glow-cyan"
            >
              {loading ? 'Processing...' : 'Run SIEM Ingestion'}
            </button>
          </div>
        </form>

        {/* Result Message */}
        {result && (
          <div className={`p-3 rounded-lg border text-xs ${
            result.error ? 'bg-rose-500/10 border-rose-500/30 text-soc-red' : 'bg-emerald-500/10 border-emerald-500/30 text-soc-neonGreen'
          }`}>
            {result.error ? (
              <div>Error: {result.error}</div>
            ) : (
              <div>
                ✓ Processed <strong>{result.processed_lines}</strong> log lines. Triggered <strong>{result.alerts_triggered}</strong> security alerts in triage queue!
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
