import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Copy, Check, Trash2, ArrowDown } from 'lucide-react';

export default function LiveLogStream({ logs, onClear }) {
  const terminalEndRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll) {
      terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const handleCopy = () => {
    const text = logs.map(l => l.raw_message || `[${l.timestamp}] ${l.source_ip} ${l.method} ${l.uri}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusColor = (code) => {
    if (!code) return 'text-soc-textMuted';
    if (code >= 200 && code < 300) return 'text-soc-neonGreen';
    if (code >= 300 && code < 400) return 'text-soc-cyan';
    if (code >= 400 && code < 500) return 'text-soc-amber';
    return 'text-soc-red';
  };

  return (
    <div className="bg-soc-panel border border-soc-panelBorder rounded-xl shadow-lg overflow-hidden flex flex-col h-[340px]">
      {/* Titlebar */}
      <div className="bg-soc-bg/95 px-4 py-2 border-b border-soc-panelBorder flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></div>
          </div>
          <span className="text-xs font-mono-code text-soc-textMuted ml-2 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-soc-red" /> chronos@siem-sensor:~$ tail -f /var/log/traffic.log
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`p-1 rounded text-xs transition flex items-center gap-1 font-mono-code ${
              autoScroll ? 'text-soc-cyan bg-soc-cyan/10' : 'text-soc-textMuted'
            }`}
            title="Toggle Auto-Scroll"
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span className="text-[10px] hidden sm:inline">{autoScroll ? 'Auto-Scroll ON' : 'Paused'}</span>
          </button>

          <button
            onClick={handleCopy}
            className="p-1 rounded text-soc-textMuted hover:text-white transition text-xs"
            title="Copy Logs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-soc-neonGreen" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {onClear && (
            <button
              onClick={onClear}
              className="p-1 rounded text-soc-textMuted hover:text-soc-red transition text-xs"
              title="Clear Terminal"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Terminal View */}
      <div className="p-3.5 font-mono-code text-[11px] overflow-y-auto flex-1 space-y-1.5 bg-soc-bg/95">
        {logs.length === 0 ? (
          <div className="text-soc-textMuted italic flex items-center gap-2">
            <span>[i] Sensor listening for syslog and web telemetry packets...</span>
            <span className="inline-block w-2 h-3 bg-soc-red animate-pulse"></span>
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="leading-relaxed flex items-start gap-2 hover:bg-soc-panel/40 px-1 rounded transition">
              <span className="text-soc-textMuted text-[10px] shrink-0 select-none">
                [{log.timestamp.slice(11, 19)}]
              </span>
              <span className="text-soc-cyan shrink-0">
                {log.source_ip}
              </span>
              {log.method && (
                <span className="text-soc-purple font-semibold shrink-0">
                  {log.method}
                </span>
              )}
              {log.status_code && (
                <span className={`${getStatusColor(log.status_code)} shrink-0`}>
                  {log.status_code}
                </span>
              )}
              <span className="text-soc-textBright truncate">
                {log.uri || log.raw_message}
              </span>
            </div>
          ))
        )}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
