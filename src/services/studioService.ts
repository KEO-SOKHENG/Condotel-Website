import { normalizeDoc, type StudioDoc } from '../studio/doc';
import { getAuthToken } from './api';

const CACHE_KEY = 'condotel_published_doc';

export interface StudioState {
  draft: StudioDoc;
  version: number;
  publishedVersion: number;
}

export interface StudioVersion {
  id: number;
  version: number;
  createdAt: string;
  author: string;
}

export class StudioError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = getAuthToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string') headers.set('Content-Type', 'application/json');
  const res = await fetch(path, { ...init, headers });
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    throw new StudioError(data?.error ?? `Request failed (${res.status})`, res.status);
  }
  return data as T;
}

export function readCachedDoc(): StudioDoc | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? normalizeDoc(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export async function fetchPublishedDoc(): Promise<StudioDoc | null> {
  try {
    const data = await call<{ document: unknown }>('/api/studio/page');
    const doc = normalizeDoc(data.document);
    localStorage.setItem(CACHE_KEY, JSON.stringify(doc));
    return doc;
  } catch {
    return null;
  }
}

export const studioApi = {
  async load(): Promise<StudioState> {
    const state = await call<StudioState>('/api/admin/studio/page');
    return { ...state, draft: normalizeDoc(state.draft) };
  },
  saveDraft: (document: StudioDoc, version: number) =>
    call<{ version: number }>('/api/admin/studio/draft', {
      method: 'PUT',
      body: JSON.stringify({ document, version }),
    }),
  publish: (version: number) =>
    call<{ publishedVersion: number }>('/api/admin/studio/publish', {
      method: 'POST',
      body: JSON.stringify({ version }),
    }),
  versions: () => call<{ items: StudioVersion[] }>('/api/admin/studio/versions'),
  restore: (id: number) => call<{ version: number }>(`/api/admin/studio/versions/${id}/restore`, { method: 'POST' }),
  async upload(file: File): Promise<string> {
    const body = new FormData();
    body.append('file', file);
    return (await call<{ url: string }>('/api/admin/media', { method: 'POST', body })).url;
  },
};
