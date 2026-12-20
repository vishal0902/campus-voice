import api, { authHeader } from './client.js';

export async function submitComplaint(payload, studentToken) {
  const { data } = await api.post('/complaints', payload, {
    headers: authHeader(studentToken),
  });
  return data;
}

export async function fetchPublicComplaints(params) {
  const { data } = await api.get('/complaints/public', { params });
  return data;
}

export async function fetchPublicComplaintById(id) {
  const { data } = await api.get(`/complaints/public/${id}`);
  return data;
}

export async function toggleComplaintUpvote(id, studentToken) {
  const { data } = await api.post(
    `/complaints/${id}/upvote`,
    {},
    { headers: authHeader(studentToken) }
  );
  return data;
}

export async function trackComplaintById(trackingId) {
  const { data } = await api.get(`/track/${encodeURIComponent(trackingId.trim().toUpperCase())}`);
  return data;
}
