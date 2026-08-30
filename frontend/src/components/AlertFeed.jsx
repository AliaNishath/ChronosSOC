import React, { useState } from 'react';
import { AlertCircle, ShieldCheck, ShieldAlert, BookOpen, Check, X, Filter } from 'lucide-react';
import { updateAlertStatus } from '../services/api';

export default function AlertFeed({ alerts, onSelectAlert, onStatusUpdated }) {
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredAlerts = alerts.filter((a) => {
    if (severityFilter !== 'ALL' && a.severity !== severityFilter) return false;
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    return true;
  });

  const handleMitigate = async (e, alertId) => {
    e.stopPropagation();
    try {
      await updateAlertStatus(alertId, 'mitigated');
      if (onStatusUpdated) onStatusUpdated();
    } catch (err) {}
  };

  const handleDismiss = async (e, alertId) => {
    e.stopPropagation();
    try {
      await updateAlertStatus(alertId, 'false_positive');
      if (onStatusUpdated) onStatusUpdated();
    } catch (err) {}
  };

  const getSeverityBadge = (sev) => {
    switch (sev) {
      case 'CRITICAL':
        return <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-500/40 text-soc-red font-bold text-[10px]">CRITICAL</span>;
      case 'HIGH':
        return <span className="px-2 py-0.5 rounded bg-orange-500/20 border border-orange-500/40 text-orange-400 font-bold text-[10px]">HIGH</span>;
      case 'MEDIUM':
        return <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-soc-amber font-bold text-[10px]">MEDIUM</span>;
      default:
        return <span className="px-2 py-0.5 rounded bg-blue-500/20 border border-blue-500/40 text-blue-400 font-bold text-[10px]">LOW</span>;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'mitigated':
        return <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-soc-neonGreen border border-emerald-500/30 text-[10px]">MITIGATED</span>;
      case 'investigating':
        return <span className="px-2 py-0.5 rounded bg-amber-500/10 text-soc-amber border border-amber-500/30 text-[10px]">INVESTIGATING</span>;
      case 'false_positive':
        return <span className="px-2 py-0.5 rounded bg-slate-500/10 text-slate-400 border border-slate-500/30 text-[10px]">DISMISSED</span>;
      default:
        return <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/30 text-[10px] animate-pulse">OPEN</span>;
    }
  };

  return (
    <div className="bg-soc-panel border border-soc-panelBorder rounded-xl p-5 shadow-lg space-y-4">
      {/* Feed Title & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-soc-panelBorder">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-soc-red" />
          <h3 className="text-sm font-semibold text-white font-mono-code uppercase tracking-wider">
            Live Incident Triage Queue ({filteredAlerts.length})
          </h3>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-code">
          <div className="flex items-center gap-1 bg-soc-bg border border-soc-panelBorder rounded-lg px-2 py-1">
            <span className="text-soc-textMuted text-[11px]">Sev:</span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-transparent text-soc-textBright focus:outline-none cursor-pointer"
            >
              <option value="ALL">All</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div className="flex items-center gap-1 bg-soc-bg border border-soc-panelBorder rounded-lg px-2 py-1">
            <span className="text-soc-textMuted text-[11px]">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-soc-textBright focus:outline-none cursor-pointer"
            >
              <option value="ALL">All</option>
              <option value="open">Open</option>
              <option value="investigating">Investigating</option>
              <option value="mitigated">Mitigated</option>
              <option value="false_positive">Dismissed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Triage Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left font-mono-code text-xs">
          <thead>
            <tr className="border-b border-soc-panelBorder/70 text-soc-textMuted text-[11px] uppercase tracking-wider">
              <th className="pb-2.5 pl-2 font-medium">Severity</th>
              <th className="pb-2.5 font-medium">Threat Title</th>
              <th className="pb-2.5 font-medium">Attacker IP</th>
              <th className="pb-2.5 font-medium">MITRE Technique</th>
              <th className="pb-2.5 font-medium">Status</th>
              <th className="pb-2.5 pr-2 font-medium text-right">SOC Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-soc-panelBorder/40">
            {filteredAlerts.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-soc-textMuted">
                  No active incidents matching selected filters.
                </td>
              </tr>
            ) : (
              filteredAlerts.map((alert) => (
                <tr
                  key={alert.id}
                  onClick={() => onSelectAlert(alert)}
                  className="hover:bg-soc-bg/80 transition cursor-pointer group"
                >
                  <td className="py-3 pl-2">
                    {getSeverityBadge(alert.severity)}
                  </td>
                  <td className="py-3 font-semibold text-soc-textBright group-hover:text-soc-cyan transition">
                    <div>{alert.title}</div>
                    <div className="text-[10px] text-soc-textMuted font-normal truncate max-w-xs">
                      Target: {alert.target}
                    </div>
                  </td>
                  <td className="py-3 text-soc-cyan">
                    <div>{alert.source_ip}</div>
                    <div className="text-[10px] text-soc-textMuted">
                      {alert.geo?.country || 'Unknown'}
                    </div>
                  </td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded bg-soc-bg border border-soc-panelBorder text-[10px] text-soc-purple">
                      {alert.mitre?.technique_id} • {alert.mitre?.technique_name}
                    </span>
                  </td>
                  <td className="py-3">
                    {getStatusBadge(alert.status)}
                  </td>
                  <td className="py-3 pr-2 text-right">
                    <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onSelectAlert(alert)}
                        className="px-2 py-1 rounded bg-soc-cyan/10 border border-soc-cyan/30 text-soc-cyan hover:bg-soc-cyan/20 transition text-[10px] flex items-center gap-1"
                        title="View Playbook & Forensics"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>Playbook</span>
                      </button>

                      {alert.status !== 'mitigated' && (
                        <button
                          onClick={(e) => handleMitigate(e, alert.id)}
                          className="p-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-soc-neonGreen hover:bg-emerald-500/20 transition"
                          title="Mitigate (Apply Firewall Drop)"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      )}

                      {alert.status !== 'false_positive' && (
                        <button
                          onClick={(e) => handleDismiss(e, alert.id)}
                          className="p-1 rounded bg-slate-500/10 border border-slate-500/30 text-slate-400 hover:bg-slate-500/20 transition"
                          title="Dismiss as False Positive"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
