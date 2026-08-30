import React from 'react';
import { Target, ExternalLink, ShieldAlert, Check } from 'lucide-react';

const MITRE_TACTICS = [
  {
    name: 'Reconnaissance',
    tacticId: 'TA0043',
    techniques: [
      { id: 'T1595', name: 'Active Scanning', cat: 'Scanner' },
      { id: 'T1592', name: 'Software / Secret Discovery', cat: 'Sensitive File Probe' },
    ]
  },
  {
    name: 'Initial Access',
    tacticId: 'TA0001',
    techniques: [
      { id: 'T1190', name: 'Exploit Public Application', cat: 'SQLi' },
      { id: 'T1133', name: 'External Remote Services', cat: 'Remote' },
    ]
  },
  {
    name: 'Execution',
    tacticId: 'TA0002',
    techniques: [
      { id: 'T1059.004', name: 'Unix Shell Execution', cat: 'Command Injection' },
      { id: 'T1059.007', name: 'JavaScript / XSS', cat: 'XSS' },
    ]
  },
  {
    name: 'Credential Access',
    tacticId: 'TA0006',
    techniques: [
      { id: 'T1110.001', name: 'Password Guessing (SSH)', cat: 'Brute Force' },
      { id: 'T1110.003', name: 'Password Spraying', cat: 'Spray' },
    ]
  },
  {
    name: 'Discovery',
    tacticId: 'TA0007',
    techniques: [
      { id: 'T1083', name: 'File / Directory Traversal', cat: 'Path Traversal' },
      { id: 'T1018', name: 'Remote System Discovery', cat: 'Discovery' },
    ]
  },
];

export default function MitreMatrix({ alerts }) {
  // Count active triggers per category
  const activeCategories = {};
  alerts.forEach(a => {
    activeCategories[a.category] = (activeCategories[a.category] || 0) + 1;
  });

  return (
    <div className="bg-soc-panel border border-soc-panelBorder rounded-xl p-5 shadow-lg space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-soc-panelBorder">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-soc-cyan" />
          <h3 className="text-sm font-semibold text-white font-mono-code uppercase tracking-wider">
            MITRE ATT&CK® Enterprise Matrix Mapping
          </h3>
        </div>
        <a
          href="https://attack.mitre.org"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-mono-code text-soc-textMuted hover:text-soc-cyan flex items-center gap-1 transition"
        >
          <span>MITRE.org</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* 5 Column Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 font-mono-code text-xs">
        {MITRE_TACTICS.map((tactic) => (
          <div key={tactic.tacticId} className="bg-soc-bg/80 border border-soc-panelBorder rounded-lg p-3 space-y-2.5">
            <div className="pb-1.5 border-b border-soc-panelBorder/70">
              <div className="font-bold text-soc-textBright truncate">{tactic.name}</div>
              <div className="text-[10px] text-soc-textMuted">{tactic.tacticId}</div>
            </div>

            <div className="space-y-2">
              {tactic.techniques.map((tech) => {
                const count = activeCategories[tech.cat] || 0;
                const isTriggered = count > 0;

                return (
                  <div
                    key={tech.id}
                    className={`p-2.5 rounded border transition ${
                      isTriggered
                        ? 'bg-rose-500/10 border-rose-500/40 text-white shadow-sm'
                        : 'bg-soc-panel/60 border-soc-panelBorder/60 text-soc-textMuted opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-[10px] font-bold ${isTriggered ? 'text-soc-red' : 'text-soc-textMuted'}`}>
                        {tech.id}
                      </span>
                      {isTriggered && (
                        <span className="px-1.5 py-0.2 rounded bg-rose-500 text-white text-[9px] font-bold">
                          {count}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] leading-tight font-medium">
                      {tech.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
