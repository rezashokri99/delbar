import axios from 'axios';
import { useAuthStore } from '../store/authStore';

/**
 * Dev default: works for Expo web and the iOS simulator (both can reach
 * the host's localhost directly). A physical device on the same network
 * needs the host machine's LAN IP instead — override via EXPO_PUBLIC_API_URL.
 */
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4100';

export const apiClient = axios.create({ baseURL: API_BASE_URL, timeout: 10000 });

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Photo/audio URLs come back from the API as storage-relative paths
 * (e.g. "/uploads/xyz.jpg") — resolve them against the API host so
 * <Image> actually has somewhere to fetch from. */
export function resolveMediaUrl(url: string): string {
  if (/^https?:\/\//.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}
