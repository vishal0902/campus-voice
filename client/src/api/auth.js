import api, { authHeader } from './client.js';

export async function verifyEnrollment(enrollmentNumber) {
  const { data } = await api.post('/auth/verify', { enrollmentNumber });
  return data;
}

export async function loginAdmin(email, password) {
  const { data } = await api.post('/auth/admin/login', { email, password });
  return data;
}

export async function fetchAdminMe(adminToken) {
  const { data } = await api.get('/auth/admin/me', {
    headers: authHeader(adminToken),
  });
  return data;
}
