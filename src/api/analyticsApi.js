import apiClient from './client';

export async function fetchDwellAnalytics({ siteId, fromUtc, toUtc }) {
  const { data } = await apiClient.post('/api/analytics/dwell', {
    siteId,
    fromUtc,
    toUtc,
  });
  return data;
}

export async function fetchFootfallAnalytics({ siteId, fromUtc, toUtc }) {
  const { data } = await apiClient.post('/api/analytics/footfall', {
    siteId,
    fromUtc,
    toUtc,
  });
  return data;
}

export async function fetchOccupancyAnalytics({ siteId, fromUtc, toUtc }) {
  const { data } = await apiClient.post('/api/analytics/occupancy', {
    siteId,
    fromUtc,
    toUtc,
  });
  return data;
}

export async function fetchDemographicsAnalytics({ siteId, fromUtc, toUtc }) {
  const { data } = await apiClient.post('/api/analytics/demographics', {
    siteId,
    fromUtc,
    toUtc,
  });
  return data;
}

export async function fetchEntryExitRecords({
  siteId,
  fromUtc,
  toUtc,
  pageSize = 10,
  pageNumber = 1,
}) {
  const { data } = await apiClient.post('/api/analytics/entry-exit', {
    siteId,
    fromUtc,
    toUtc,
    pageSize,
    pageNumber,
  });
  return data;
}
