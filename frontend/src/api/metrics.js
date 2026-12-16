import { apiClient as httpClient } from './httpClient';

/** One of the dashboard's metrics, from /metrics/{metricType}. */
export const fetchMetrics = async (metricType, params) => {
  try {
    const response = await httpClient.get(`/metrics/${metricType}`, params ? { params } : undefined);
    return response.data;
  } catch (error) {
    console.error(`Fehler beim Abrufen der Metrik ${metricType}:`, error);
    throw error;
  }
};
