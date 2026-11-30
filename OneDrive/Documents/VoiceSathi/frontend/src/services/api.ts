const API_BASE = '/api';

export async function sendMessage(sessionId: string, language: string, text: string) {
  const res = await fetch(`${API_BASE}/assistant/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, language, text })
  });
  if (!res.ok) throw new Error('Assistant communication failed');
  return res.json();
}

export async function resetSession(sessionId: string) {
  const res = await fetch(`${API_BASE}/assistant/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId })
  });
  return res.json();
}

export async function getClinics(area?: string, specialty?: string, language?: string) {
  const params = new URLSearchParams();
  if (area) params.append('area', area);
  if (specialty) params.append('specialty', specialty);
  if (language) params.append('language', language);
  const res = await fetch(`${API_BASE}/clinics?${params.toString()}`);
  return res.json();
}

export async function getAppointments() {
  const res = await fetch(`${API_BASE}/appointments`);
  return res.json();
}

export async function createAppointment(data: any) {
  const res = await fetch(`${API_BASE}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function cancelAppointment(id: string) {
  const res = await fetch(`${API_BASE}/appointments/${id}`, {
    method: 'DELETE'
  });
  return res.json();
}

export async function getReminders() {
  const res = await fetch(`${API_BASE}/reminders`);
  return res.json();
}

export async function triggerReminder(id: string) {
  const res = await fetch(`${API_BASE}/reminders/${id}/trigger`, {
    method: 'POST'
  });
  return res.json();
}

export async function getAdminStats() {
  const res = await fetch(`${API_BASE}/admin/stats`);
  return res.json();
}
