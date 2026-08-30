import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import StatsGrid from './components/StatsGrid';
import AttackMap from './components/AttackMap';
import MitreMatrix from './components/MitreMatrix';
import AlertFeed from './components/AlertFeed';
import LiveLogStream from './components/LiveLogStream';
import IncidentModal from './components/IncidentModal';
import IngestModal from './components/IngestModal';
import AnalyticsCharts from './components/AnalyticsCharts';

import {
  fetchStats,
  fetchAlerts,
  fetchLogs,
  subscribeSiemStream
} from './services/api';

import {
  Globe,
  Target,
  AlertCircle,
  Terminal,
  BarChart3
} from 'lucide-react';

export default function App() {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [isIngestOpen, setIsIngestOpen] = useState(false);
  const [simActive, setSimActive] = useState(true);
  const [activeTab, setActiveTab] = useState('map');

  useEffect(() => {
    // Initial fetch
    refreshData();

    // Subscribe to SSE stream
    const unsubscribe = subscribeSiemStream(
      (eventType, data) => {
        if (eventType === 'stats') {
          setStats(data);
        } else if (eventType === 'log') {
          setLogs((prev) => [data, ...prev.slice(0, 150)]);
        } else if (eventType === 'alert') {
          setAlerts((prev) => [data, ...prev.slice(0, 75)]);
          // Also refresh stats when an alert arrives
          fetchStats().then((s) => s && setStats(s));
        }
      },
      (err) => {
        // Fallback polling if SSE drops
      }
    );

    // Periodic stats polling fallback
    const interval = setInterval(() => {
      fetchStats().then((s) => s && setStats(s));
    }, 5000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const refreshData = async () => {
    const [s, a, l] = await Promise.all([
      fetchStats(),
      fetchAlerts(),
      fetchLogs(100)
    ]);
    if (s) setStats(s);
    if (a) setAlerts(a);
    if (l) setLogs(l);
  };

  return (
    <div className="min-h-screen bg-soc-bg text-soc-textBright font-sans flex flex-col selection:bg-soc-red selection:text-white">
      {/* Top Navbar */}
      <Navbar
        stats={stats}
        onOpenIngest={() => setIsIngestOpen(true)}
        simActive={simActive}
        setSimActive={setSimActive}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 space-y-6">
        
        {/* KPI Telemetry Grid */}
        <StatsGrid stats={stats} />

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-soc-panelBorder pb-2 overflow-x-auto font-mono-code text-xs">
          {[
            { id: 'map', label: 'Global Attack Map & Triage', icon: Globe },
            { id: 'mitre', label: 'MITRE ATT&CK® Matrix', icon: Target },
            { id: 'analytics', label: 'Threat Intel Analytics', icon: BarChart3 },
            { id: 'terminal', label: `Live Sensor Feed (${logs.length})`, icon: Terminal },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                  isActive
                    ? 'bg-soc-red/10 border border-soc-red text-soc-red shadow-sm'
                    : 'bg-soc-bg border border-transparent text-soc-textMuted hover:text-white hover:border-soc-panelBorder'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Views */}
        <div>
          {activeTab === 'map' && (
            <div className="space-y-6">
              {/* World Attack Map */}
              <AttackMap alerts={alerts} />

              {/* Grid: Incident Triage Queue + Live Sensor Stream */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <AlertFeed
                    alerts={alerts}
                    onSelectAlert={(a) => setSelectedAlert(a)}
                    onStatusUpdated={refreshData}
                  />
                </div>
                <div>
                  <LiveLogStream logs={logs} onClear={() => setLogs([])} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mitre' && (
            <div className="space-y-6">
              <MitreMatrix alerts={alerts} />
              <AlertFeed
                alerts={alerts}
                onSelectAlert={(a) => setSelectedAlert(a)}
                onStatusUpdated={refreshData}
              />
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <AnalyticsCharts stats={stats} />
              <AlertFeed
                alerts={alerts}
                onSelectAlert={(a) => setSelectedAlert(a)}
                onStatusUpdated={refreshData}
              />
            </div>
          )}

          {activeTab === 'terminal' && (
            <div className="space-y-6">
              <LiveLogStream logs={logs} onClear={() => setLogs([])} />
              <AlertFeed
                alerts={alerts}
                onSelectAlert={(a) => setSelectedAlert(a)}
                onStatusUpdated={refreshData}
              />
            </div>
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-soc-panelBorder/70 bg-soc-panel/50 py-4 px-4 text-center text-xs font-mono-code text-soc-textMuted mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>ChronosSOC • Real-Time SIEM & Autonomous Threat Hunting Platform</span>
          <span className="text-soc-textBright">Built for Cybersecurity Portfolio • Alia Nishath</span>
        </div>
      </footer>

      {/* Incident Drilldown & Playbook Modal */}
      <IncidentModal
        alert={selectedAlert}
        onClose={() => setSelectedAlert(null)}
        onStatusUpdated={refreshData}
      />

      {/* Custom Log Ingestion Modal */}
      <IngestModal
        isOpen={isIngestOpen}
        onClose={() => setIsIngestOpen(false)}
        onIngested={refreshData}
      />
    </div>
  );
}
