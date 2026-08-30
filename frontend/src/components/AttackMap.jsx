import React, { useState } from 'react';
import { Globe, Shield, Radio, Crosshair } from 'lucide-react';

// Converts standard Latitude / Longitude coordinates into SVG Canvas (1000x500) X/Y
function projectCoords(lat, lng) {
  const x = (lng + 180) * (1000 / 360);
  const y = (90 - lat) * (500 / 180);
  return { x: Math.max(10, Math.min(990, x)), y: Math.max(10, Math.min(490, y)) };
}

// Protected SOC Perimeter Coordinates (e.g., Frankfurt / US East datacenter)
const TARGET_NODE = { lat: 39.0438, lng: -77.4874, label: "HQ Datacenter (Protected)" };
const TARGET_XY = projectCoords(TARGET_NODE.lat, TARGET_NODE.lng);

export default function AttackMap({ alerts }) {
  const [hoveredNode, setHoveredNode] = useState(null);

  // Take the most recent 15 active threat actors
  const recentThreats = alerts.slice(0, 15).filter(a => a.geo && a.geo.latitude && a.geo.longitude);

  return (
    <div className="bg-soc-panel border border-soc-panelBorder rounded-xl p-5 shadow-lg relative overflow-hidden space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-soc-panelBorder">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-soc-red" />
          <h3 className="text-sm font-semibold text-white font-mono-code uppercase tracking-wider">
            Live Global Threat Vector & Attack Map
          </h3>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono-code">
          <span className="flex items-center gap-1.5 text-soc-neonGreen">
            <span className="w-2 h-2 rounded-full bg-soc-neonGreen"></span> Target HQ
          </span>
          <span className="flex items-center gap-1.5 text-soc-red">
            <span className="w-2 h-2 rounded-full bg-soc-red animate-ping"></span> Active Attackers ({recentThreats.length})
          </span>
        </div>
      </div>

      {/* SVG Canvas Map */}
      <div className="relative w-full h-[400px] bg-soc-bg/95 rounded-lg border border-soc-panelBorder/70 overflow-hidden flex items-center justify-center">
        
        {/* Subtle World Grid Lines & Equator */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(18,28,51,0.5)_0%,transparent_80%)] pointer-events-none"></div>

        <svg viewBox="0 0 1000 500" className="w-full h-full">
          {/* Latitude / Longitude background grid */}
          <line x1="0" y1="250" x2="1000" y2="250" stroke="#121c33" strokeWidth="1" strokeDasharray="5,5" />
          <line x1="500" y1="0" x2="500" y2="500" stroke="#121c33" strokeWidth="1" strokeDasharray="5,5" />

          {/* Simplified Continental Outlines (Landmass Path Shapes) */}
          <path
            d="M 150 120 Q 220 80 300 130 Q 280 220 200 240 Q 140 180 150 120 Z 
               M 230 260 Q 320 280 300 420 Q 240 460 220 350 Z 
               M 460 110 Q 560 90 580 180 Q 520 220 450 170 Z 
               M 470 200 Q 590 220 560 380 Q 480 370 470 200 Z 
               M 600 100 Q 820 80 880 200 Q 750 260 620 180 Z 
               M 750 320 Q 880 330 850 440 Q 740 420 750 320 Z"
            fill="#091022"
            stroke="#162340"
            strokeWidth="1.5"
            opacity="0.6"
          />

          {/* Attack Laser Vectors (Bezier Curves from Attacker to Target) */}
          {recentThreats.map((threat, idx) => {
            const src = projectCoords(threat.geo.latitude, threat.geo.longitude);
            const midX = (src.x + TARGET_XY.x) / 2;
            const midY = Math.min(src.y, TARGET_XY.y) - 50;

            const isCrit = threat.severity === 'CRITICAL';
            const color = isCrit ? '#ff0055' : '#ffaa00';

            return (
              <g key={`vector-${threat.id || idx}`}>
                <path
                  d={`M ${src.x} ${src.y} Q ${midX} ${midY} ${TARGET_XY.x} ${TARGET_XY.y}`}
                  fill="none"
                  stroke={color}
                  strokeWidth="1.5"
                  className="animate-laser opacity-70"
                />
              </g>
            );
          })}

          {/* Protected Target HQ Node */}
          <g>
            <circle
              cx={TARGET_XY.x}
              cy={TARGET_XY.y}
              r="16"
              fill="#00ff88"
              fillOpacity="0.15"
              stroke="#00ff88"
              strokeWidth="2"
            />
            <circle
              cx={TARGET_XY.x}
              cy={TARGET_XY.y}
              r="5"
              fill="#00ff88"
            />
            <text
              x={TARGET_XY.x}
              y={TARGET_XY.y - 12}
              textAnchor="middle"
              fill="#00ff88"
              fontSize="11"
              fontFamily="Fira Code, monospace"
              fontWeight="bold"
            >
              PROTECTED TARGET HQ
            </text>
          </g>

          {/* Attacker Nodes */}
          {recentThreats.map((threat, idx) => {
            const pos = projectCoords(threat.geo.latitude, threat.geo.longitude);
            const isCrit = threat.severity === 'CRITICAL';
            const color = isCrit ? '#ff0055' : '#ffaa00';

            return (
              <g
                key={`node-${threat.id || idx}`}
                onMouseEnter={() => setHoveredNode(threat)}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="12"
                  fill={color}
                  fillOpacity="0.25"
                  className="beacon-pulse"
                />
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="4.5"
                  fill={color}
                />
              </g>
            );
          })}
        </svg>

        {/* Hovered Threat Actor Card Overlay */}
        {hoveredNode && (
          <div className="absolute top-4 left-4 bg-soc-panel/95 border border-soc-red/60 rounded-lg p-3 shadow-glow-red backdrop-blur-md text-xs font-mono-code z-20 pointer-events-none animate-fade-in space-y-1">
            <div className="flex items-center justify-between gap-4 pb-1 border-b border-soc-panelBorder">
              <span className="text-soc-red font-bold">{hoveredNode.title}</span>
              <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px]">
                {hoveredNode.severity}
              </span>
            </div>
            <div className="text-soc-textBright">IP: <span className="text-soc-cyan">{hoveredNode.source_ip}</span></div>
            <div className="text-soc-textMuted">Origin: {hoveredNode.geo?.city}, {hoveredNode.geo?.country} ({hoveredNode.geo?.country_code})</div>
            <div className="text-soc-textMuted text-[10px]">ASN: {hoveredNode.geo?.asn}</div>
          </div>
        )}

      </div>
    </div>
  );
}
