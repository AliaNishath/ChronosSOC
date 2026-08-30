/**
 * ChronosSOC SIEM API Client Service
 */

const API_BASE = '/api';

export async function fetchStats() {
  try {
    const res = await fetch(`${API_BASE}/stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function fetchAlerts(category, severity) {
  try {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (severity) params.append('severity', severity);
    const res = await fetch(`${API_BASE}/alerts?${params.toString()}`);
    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    return [];
  }
}

export async function fetchLogs(limit = 100) {
  try {
    const res = await fetch(`${API_BASE}/logs?limit=${limit}`);
    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    return [];
  }
}

export function subscribeSiemStream(onEvent, onError) {
  const eventSource = new EventSource(`${API_BASE}/stream`);

  eventSource.addEventListener('stats', (e) => {
    try {
      onEvent('stats', JSON.parse(e.data));
    } catch (err) {}
  });

  eventSource.addEventListener('log', (e) => {
    try {
      onEvent('log', JSON.parse(e.data));
    } catch (err) {}
  });

  eventSource.addEventListener('alert', (e) => {
    try {
      onEvent('alert', JSON.parse(e.data));
    } catch (err) {}
  });

  eventSource.onerror = (err) => {
    if (onError) onError(err);
  };

  return () => {
    eventSource.close();
  };
}

export async function ingestLogs(rawLogs, logFormat = 'auto') {
  const res = await fetch(`${API_BASE}/logs/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw_logs: rawLogs, log_format: logFormat }),
  });
  if (!res.ok) throw new Error('Ingestion failed');
  return await res.json();
}

export async function updateAlertStatus(alertId, status) {
  const res = await fetch(`${API_BASE}/alerts/${alertId}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed to update alert');
  return await res.json();
}

export async function fetchPlaybook(alertId) {
  const res = await fetch(`${API_BASE}/playbook/${alertId}`);
  if (!res.ok) throw new Error('Playbook not found');
  return await res.json();
}

export async function toggleSimulator(enabled) {
  const res = await fetch(`${API_BASE}/simulator/toggle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled }),
  });
  if (!res.ok) throw new Error('Toggle failed');
  return await res.json();
}

export function getExportUrl(format = 'json') {
  return `${API_BASE}/export?format=${format}`;
}
