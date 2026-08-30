import React from 'react';
import { BarChart3, Globe, Shield, PieChart } from 'lucide-react';

export default function AnalyticsCharts({ stats }) {
  if (!stats) return null;

  const topVectors = stats.top_vectors || [];
  const topCountries = stats.top_countries || [];
  const topAttackers = stats.top_attackers || [];

  const maxVectorCount = topVectors.length > 0 ? Math.max(...topVectors.map(v => v.count)) : 1;
  const maxCountryCount = topCountries.length > 0 ? Math.max(...topCountries.map(c => c.count)) : 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      
      {/* 1. Attack Vectors Breakdown */}
      <div className="bg-soc-panel border border-soc-panelBorder rounded-xl p-5 shadow-lg space-y-3 font-mono-code text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-soc-panelBorder">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-soc-red" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Top Attack Vectors</h3>
          </div>
        </div>

        {topVectors.length === 0 ? (
          <div className="text-soc-textMuted py-8 text-center">No attack categories recorded yet.</div>
        ) : (
          <div className="space-y-2.5">
            {topVectors.map((v) => {
              const pct = Math.round((v.count / maxVectorCount) * 100);
              return (
                <div key={v.category} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-soc-textBright font-semibold">{v.category}</span>
                    <span className="text-soc-red font-bold">{v.count}</span>
                  </div>
                  <div className="w-full h-1.5 bg-soc-bg rounded-full overflow-hidden border border-soc-panelBorder">
                    <div
                      className="h-full bg-gradient-to-r from-rose-500 to-amber-400 rounded-full"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Attacker Countries */}
      <div className="bg-soc-panel border border-soc-panelBorder rounded-xl p-5 shadow-lg space-y-3 font-mono-code text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-soc-panelBorder">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-soc-cyan" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Top Origin Countries</h3>
          </div>
        </div>

        {topCountries.length === 0 ? (
          <div className="text-soc-textMuted py-8 text-center">No origin countries recorded yet.</div>
        ) : (
          <div className="space-y-2.5">
            {topCountries.map((c) => {
              const pct = Math.round((c.count / maxCountryCount) * 100);
              return (
                <div key={c.country} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-soc-textBright font-semibold">{c.country}</span>
                    <span className="text-soc-cyan font-bold">{c.count}</span>
                  </div>
                  <div className="w-full h-1.5 bg-soc-bg rounded-full overflow-hidden border border-soc-panelBorder">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Top Attacker IP Standings */}
      <div className="bg-soc-panel border border-soc-panelBorder rounded-xl p-5 shadow-lg space-y-3 font-mono-code text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-soc-panelBorder">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-soc-purple" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Top Threat Actors (IP)</h3>
          </div>
        </div>

        {topAttackers.length === 0 ? (
          <div className="text-soc-textMuted py-8 text-center">No attacker IPs identified yet.</div>
        ) : (
          <div className="space-y-2">
            {topAttackers.map((att, i) => (
              <div key={i} className="p-2 rounded bg-soc-bg/80 border border-soc-panelBorder flex items-center justify-between">
                <div>
                  <div className="text-soc-cyan font-bold">{att.ip}</div>
                  <div className="text-[10px] text-soc-textMuted">{att.geo?.country || 'Unknown'}</div>
                </div>
                <div className="px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/30 text-soc-red font-bold text-[10px]">
                  {att.count} Hits
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
