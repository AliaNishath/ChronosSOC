import React, { useState, useEffect } from 'react';
import { ShieldAlert, Terminal, Check, Copy, X, BookOpen, ShieldCheck, Globe } from 'lucide-react';
import { fetchPlaybook, updateAlertStatus } from '../services/api';

export default function IncidentModal({ alert, onClose, onStatusUpdated }) {
  const [playbook, setPlaybook] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (alert) {
      setLoading(true);
      fetchPlaybook(alert.id)
        .then((data) => setPlaybook(data))
        .catch(() => setPlaybook(null))
        .finally(() => setLoading(false));
    }
  }, [alert]);

  if (!alert) return null;

  const handleCopyCmd = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleMitigate = async () => {
    try {
      await updateAlertStatus(alert.id, 'mitigated');
      if (onStatusUpdated) onStatusUpdated();
      onClose();
    } catch (err) {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in font-mono-code text-xs">
      <div className="bg-soc-panel border border-soc-panelBorder rounded-xl max-w-2xl w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto relative">
        
        {/* Titlebar */}
        <div className="flex items-center justify-between pb-3 border-b border-soc-panelBorder">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-soc-red" />
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Incident Forensics & Containment Playbook
              </h3>
              <div className="text-[10px] text-soc-textMuted">ID: {alert.id} • {alert.timestamp}</div>
            </div>
          </div>
          <button onClick={onClose} className="text-soc-textMuted hover:text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Threat Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="p-2.5 rounded bg-soc-bg border border-soc-panelBorder">
            <div className="text-soc-textMuted text-[10px]">CATEGORY / VECTOR</div>
            <div className="font-bold text-soc-red mt-0.5">{alert.category}</div>
          </div>
          <div className="p-2.5 rounded bg-soc-bg border border-soc-panelBorder">
            <div className="text-soc-textMuted text-[10px]">ATTACKER IP / GEO</div>
            <div className="font-bold text-soc-cyan mt-0.5">{alert.source_ip}</div>
            <div className="text-[10px] text-soc-textMuted">{alert.geo?.city}, {alert.geo?.country}</div>
          </div>
          <div className="p-2.5 rounded bg-soc-bg border border-soc-panelBorder">
            <div className="text-soc-textMuted text-[10px]">MITRE TECHNIQUE</div>
            <div className="font-bold text-soc-purple mt-0.5">{alert.mitre?.technique_id}</div>
            <div className="text-[10px] text-soc-textMuted truncate">{alert.mitre?.technique_name}</div>
          </div>
        </div>

        {/* Forensic Evidence Payload */}
        <div className="space-y-1">
          <div className="text-soc-textMuted text-[10px] uppercase">Forensic Evidence / Matched Log:</div>
          <div className="p-3 rounded bg-soc-bg border border-rose-500/30 text-rose-300 break-all text-[11px]">
            {alert.evidence || alert.description}
          </div>
        </div>

        {/* Automated Firewall Containment Commands */}
        {playbook && playbook.firewall_commands && (
          <div className="space-y-2">
            <div className="text-soc-textMuted text-[10px] uppercase flex items-center justify-between">
              <span>Automated Firewall Containment Rules:</span>
              <span className="text-soc-neonGreen">Copy & Execute</span>
            </div>

            {Object.entries(playbook.firewall_commands).map(([fwName, cmd]) => (
              <div key={fwName} className="p-2.5 rounded bg-soc-bg border border-soc-panelBorder flex items-center justify-between gap-2">
                <div className="truncate flex-1">
                  <span className="text-soc-cyan font-bold uppercase mr-2 text-[10px]">{fwName}:</span>
                  <code className="text-soc-textBright text-[10px]">{cmd}</code>
                </div>
                <button
                  onClick={() => handleCopyCmd(fwName, cmd)}
                  className="px-2 py-1 rounded bg-soc-panel border border-soc-panelBorder hover:border-soc-cyan text-[10px] flex items-center gap-1 text-soc-textBright transition shrink-0"
                >
                  {copiedKey === fwName ? <Check className="w-3 h-3 text-soc-neonGreen" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === fwName ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Containment Steps */}
        {playbook && playbook.containment_steps && (
          <div className="space-y-1.5">
            <div className="text-soc-textMuted text-[10px] uppercase">SOC Triage Containment Steps:</div>
            <div className="space-y-1 text-[11px] text-soc-textBright">
              {playbook.containment_steps.map((step, i) => (
                <div key={i} className="p-1.5 rounded bg-soc-bg/60 border border-soc-panelBorder/50">
                  {step}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-3 border-t border-soc-panelBorder flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-soc-bg border border-soc-panelBorder text-soc-textMuted hover:text-white transition"
          >
            Close
          </button>

          <button
            onClick={handleMitigate}
            className="px-5 py-2 rounded-lg bg-soc-neonGreen/10 border border-soc-neonGreen text-soc-neonGreen hover:bg-soc-neonGreen/20 font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Mark Incident Mitigated</span>
          </button>
        </div>

      </div>
    </div>
  );
}
