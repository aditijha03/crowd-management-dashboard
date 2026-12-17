import apiClient from './client';

export async function fetchSites() {
  const { data } = await apiClient.get('/api/sites');
  return data;
}

export async function fetchSiteById(siteId) {
  const { data } = await apiClient.get(`/api/sites/${encodeURIComponent(siteId)}`);
  return data;
}
