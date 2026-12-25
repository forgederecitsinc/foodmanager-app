import type { AppState } from '../types';

const GIST_FILENAME = 'mealquest-data.json';

interface GistResponse {
  id: string;
  files: Record<string, { content?: string; raw_url?: string }>;
}

function headers(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token.trim()}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };
}

export async function createSyncGist(
  token: string,
  state: AppState
): Promise<string> {
  const res = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify({
      description: 'MealQuest personal meal planner & achievements backup',
      public: false,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(state, null, 2),
        },
      },
    }),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`GitHub Gist creation failed (${res.status}): ${msg}`);
  }

  const data = (await res.json()) as GistResponse;
  return data.id;
}

export async function pullFromGist(
  token: string,
  gistId: string
): Promise<AppState> {
  const res = await fetch(`https://api.github.com/gists/${gistId.trim()}`, {
    headers: headers(token),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Failed to fetch Gist (${res.status}): ${msg}`);
  }

  const data = (await res.json()) as GistResponse;
  const file = data.files[GIST_FILENAME];
  if (!file || !file.content) {
    throw new Error(`File "${GIST_FILENAME}" not found in Gist ${gistId}`);
  }

  const parsed = JSON.parse(file.content) as AppState;
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.meals)) {
    throw new Error('Gist data is not a valid MealQuest backup.');
  }
  return parsed;
}

export async function pushToGist(
  token: string,
  gistId: string,
  state: AppState
): Promise<void> {
  const res = await fetch(`https://api.github.com/gists/${gistId.trim()}`, {
    method: 'PATCH',
    headers: headers(token),
    body: JSON.stringify({
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(state, null, 2),
        },
      },
    }),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`Failed to update Gist (${res.status}): ${msg}`);
  }
}

export async function smartSyncGist(
  token: string,
  gistId: string,
  localState: AppState
): Promise<{ action: 'pushed' | 'pulled' | 'in_sync'; state: AppState }> {
  const remote = await pullFromGist(token, gistId);
  const localTime = Date.parse(localState.updatedAt || '1970-01-01');
  const remoteTime = Date.parse(remote.updatedAt || '1970-01-01');

  if (remoteTime > localTime) {
    return { action: 'pulled', state: remote };
  }
  if (localTime > remoteTime) {
    await pushToGist(token, gistId, localState);
    return { action: 'pushed', state: localState };
  }
  return { action: 'in_sync', state: localState };
}
