import React from 'react';
import { Activity, AlertOctagon, ShieldAlert, ShieldCheck, Zap } from 'lucide-react';

export default function StatsGrid({ stats }) {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* 1. Ingested Events & EPS */}
      <div className="bg-soc-panel border border-soc-panelBorder rounded-xl p-4 shadow-md flex items-center justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-soc-textMuted font-mono-code mb-1">
            LOGS INGESTED
          </div>
          <div className="text-2xl font-extrabold font-mono-code text-white">
            {stats.total_events || 0}
          </div>
          <div className="text-[11px] text-soc-cyan font-mono-code mt-0.5 flex items-center gap-1">
            <Zap className="w-3 h-3" /> {stats.events_per_second || 0} EPS (Events/sec)
          </div>
        </div>
        <div className="p-3 rounded-lg bg-soc-cyan/10 border border-soc-cyan/30 text-soc-cyan">
          <Activity className="w-6 h-6" />
        </div>
      </div>

      {/* 2. Active Triage Incidents */}
      <div className="bg-soc-panel border border-soc-panelBorder rounded-xl p-4 shadow-md flex items-center justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-soc-textMuted font-mono-code mb-1">
            ACTIVE INCIDENTS
          </div>
          <div className="text-2xl font-extrabold font-mono-code text-soc-red">
            {stats.active_incidents || 0}
          </div>
          <div className="text-[11px] text-soc-textMuted font-mono-code mt-0.5">
            Requires SOC Triage
          </div>
        </div>
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-soc-red shadow-glow-red">
          <AlertOctagon className="w-6 h-6 animate-pulse" />
        </div>
      </div>

      {/* 3. Critical / High Threats */}
      <div className="bg-soc-panel border border-soc-panelBorder rounded-xl p-4 shadow-md flex items-center justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-soc-textMuted font-mono-code mb-1">
            CRITICAL / HIGH
          </div>
          <div className="text-2xl font-extrabold font-mono-code text-orange-400">
            {(stats.critical_alerts || 0) + (stats.high_alerts || 0)}
          </div>
          <div className="text-[11px] text-rose-400 font-mono-code mt-0.5">
            {stats.critical_alerts || 0} Critical Exploits
          </div>
        </div>
        <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/30 text-orange-400">
          <ShieldAlert className="w-6 h-6" />
        </div>
      </div>

      {/* 4. Mitigated & Hardened Assets */}
      <div className="bg-soc-panel border border-soc-panelBorder rounded-xl p-4 shadow-md flex items-center justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-soc-textMuted font-mono-code mb-1">
            MITIGATED THREATS
          </div>
          <div className="text-2xl font-extrabold font-mono-code text-soc-neonGreen">
            {stats.mitigated_count || 0}
          </div>
          <div className="text-[11px] text-soc-neonGreen font-mono-code mt-0.5">
            Contained via Firewall
          </div>
        </div>
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-soc-neonGreen">
          <ShieldCheck className="w-6 h-6" />
        </div>
      </div>

    </div>
  );
}
