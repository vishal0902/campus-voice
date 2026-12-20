import api, { authHeader } from './client.js';

export async function fetchAdminStats(adminToken) {
  const { data } = await api.get('/admin/stats', {
    headers: authHeader(adminToken),
  });
  return data;
}

export async function fetchAdminComplaints(params, adminToken) {
  const { data } = await api.get('/admin/complaints', {
    params,
    headers: authHeader(adminToken),
  });
  return data;
}

export async function fetchAdminComplaintById(id, adminToken) {
  const { data } = await api.get(`/admin/complaints/${id}`, {
    headers: authHeader(adminToken),
  });
  return data;
}

export async function updateAdminComplaint(id, payload, adminToken) {
  const { data } = await api.patch(`/admin/complaints/${id}`, payload, {
    headers: authHeader(adminToken),
  });
  return data;
}

export async function postAdminResponse(id, payload, adminToken) {
  const { data } = await api.post(`/admin/complaints/${id}/responses`, payload, {
    headers: authHeader(adminToken),
  });
  return data;
}
