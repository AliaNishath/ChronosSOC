import React, { useState, useEffect } from 'react';
import { Shield, Radio, Play, Pause, Upload, Download, Github, AlertTriangle } from 'lucide-react';
import { toggleSimulator, getExportUrl } from '../services/api';

export default function Navbar({ stats, onOpenIngest, simActive, setSimActive }) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toISOString().slice(11, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleSim = async () => {
    try {
      const next = !simActive;
      await toggleSimulator(next);
      setSimActive(next);
    } catch (err) {}
  };

  const getThreatLevelColor = (level) => {
    switch (level) {
      case 'SEVERE': return 'bg-rose-500/20 text-soc-red border-rose-500/40 shadow-glow-red';
      case 'HIGH': return 'bg-orange-500/20 text-orange-400 border-orange-500/40';
      case 'ELEVATED': return 'bg-amber-500/20 text-soc-amber border-amber-500/40';
      default: return 'bg-emerald-500/20 text-soc-neonGreen border-emerald-500/40';
    }
  };

  return (
    <header className="border-b border-soc-panelBorder bg-soc-panel/90 backdrop-blur-md sticky top-0 z-50 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo & SOC Identifier */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-soc-bg border border-soc-red/40 shadow-glow-red">
            <Shield className="w-6 h-6 text-soc-red" />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-soc-red rounded-full ring-2 ring-soc-bg animate-pulse"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-wider text-white font-mono-code">
                CHRONOS<span className="text-soc-red">SOC</span>
              </span>
              <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-soc-red/10 border border-soc-red/30 text-soc-red font-mono-code">
                SIEM v1.0
              </span>
            </div>
            <p className="text-xs text-soc-textMuted hidden sm:block">
              Real-Time SIEM & Autonomous Threat Hunting Engine
            </p>
          </div>
        </div>

        {/* Threat Level & Live Telemetry */}
        <div className="hidden md:flex items-center gap-4 text-xs font-mono-code">
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded border ${getThreatLevelColor(stats?.threat_level || 'NORMAL')}`}>
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>DEFCON: <strong>{stats?.threat_level || 'NORMAL'}</strong></span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded bg-soc-bg/80 border border-soc-panelBorder">
            <Radio className={`w-3.5 h-3.5 ${simActive ? 'text-soc-red animate-pulse' : 'text-soc-textMuted'}`} />
            <span className="text-soc-textMuted">SIMULATOR:</span>
            <span className={simActive ? 'text-soc-red font-semibold' : 'text-soc-textMuted'}>
              {simActive ? 'ACTIVE' : 'PAUSED'}
            </span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded bg-soc-bg/80 border border-soc-panelBorder">
            <span className="text-soc-textMuted">UTC:</span>
            <span className="text-soc-textBright">{time}</span>
          </div>
        </div>

        {/* Actions Hub */}
        <div className="flex items-center gap-2.5">
          {/* Simulator Toggle Button */}
          <button
            onClick={handleToggleSim}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-code rounded-md border transition ${
              simActive
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
            }`}
            title="Toggle Live Attack Simulation"
          >
            {simActive ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span className="hidden sm:inline">{simActive ? 'Pause Attack Feed' : 'Start Attack Feed'}</span>
          </button>

          {/* Ingest Logs Button */}
          <button
            onClick={onOpenIngest}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-code rounded-md bg-soc-cyan/10 border border-soc-cyan/30 text-soc-cyan hover:bg-soc-cyan/20 transition"
            title="Ingest Custom Logs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ingest Logs</span>
          </button>

          {/* Export Alerts Button */}
          <a
            href={getExportUrl('csv')}
            download
            className="p-2 rounded-md bg-soc-panelBorder/40 border border-soc-panelBorder text-soc-textMuted hover:text-white hover:border-soc-cyan/50 transition"
            title="Export CSV Alerts"
          >
            <Download className="w-3.5 h-3.5" />
          </a>

          {/* GitHub Repo */}
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="p-2 rounded-md bg-soc-panelBorder/40 border border-soc-panelBorder text-soc-textMuted hover:text-white hover:border-soc-red/50 transition"
            title="GitHub Repository"
          >
            <Github className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </header>
  );
}
