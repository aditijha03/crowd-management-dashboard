import apiClient from './client';

export async function loginRequest(credentials) {
  const { data } = await apiClient.post('/api/auth/login', credentials);
  return data;
}
