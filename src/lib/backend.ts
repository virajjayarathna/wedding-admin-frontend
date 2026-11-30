import 'server-only';
import { env } from './env';

/** Thin fetch wrapper for server-to-server calls to wedding-backend. */
export function backendFetch(path: string, init?: RequestInit): Promise<Response> {
  const url = new URL(path.replace(/^\//, ''), `${env.API_BASE_URL}/`);
  return fetch(url, init);
}
