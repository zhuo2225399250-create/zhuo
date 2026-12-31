import fs from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_BASE_URL = 'https://openapi.tripo3d.ai/v3';

export class TripoError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'TripoError';
    this.details = details;
  }
}

export class TripoClient {
  constructor({ apiKey, baseUrl = DEFAULT_BASE_URL, fetchImpl = fetch } = {}) {
    if (!apiKey) throw new TripoError('TRIPO_API_KEY is not configured');
    this.apiKey = apiKey;
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.fetch = fetchImpl;
  }

  async request(endpoint, { method = 'GET', body } = {}) {
    const headers = { Authorization: 'Bearer ' + this.apiKey };
    const init = { method, headers };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
    const response = await this.fetch(this.baseUrl + endpoint, init);
    const type = response.headers.get('content-type') || '';
    const payload = type.includes('application/json') ? await response.json() : await response.text();
    if (!response.ok || (payload && payload.code !== undefined && payload.code !== 0)) {
      throw new TripoError('Tripo API request failed (' + response.status + ')', { status: response.status, payload });
    }
    return payload;
  }

  createTextToModel({ prompt, model = 'v3.5-20261108', ...options }) {
    if (!prompt || !prompt.trim()) throw new TripoError('prompt is required');
    return this.request('/generation/text-to-model', { method: 'POST', body: { prompt, model, ...options } });
  }

  getTask(taskId) {
    if (!taskId) throw new TripoError('taskId is required');
    return this.request('/tasks/' + encodeURIComponent(taskId));
  }

  getBalance() {
    return this.request('/account/balance');
  }

  async waitForTask(taskId, { intervalMs = 2000, timeoutMs = 600000, onProgress } = {}) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      const result = await this.getTask(taskId);
      const data = result.data || result;
      if (onProgress) onProgress(data);
      if (data.status === 'success') return data;
      if (['failed', 'cancelled', 'banned', 'expired'].includes(data.status)) {
        throw new TripoError('Tripo task ' + data.status, { task: data });
      }
      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }
    throw new TripoError('Timed out waiting for Tripo task', { taskId });
  }

  async uploadFile(filePath) {
    const bytes = await fs.readFile(filePath);
    const form = new FormData();
    form.append('file', new Blob([bytes]), path.basename(filePath));
    const response = await this.fetch(this.baseUrl + '/files', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + this.apiKey },
      body: form
    });
    const payload = await response.json();
    if (!response.ok || payload.code !== 0) throw new TripoError('File upload failed', { status: response.status, payload });
    return payload;
  }
}
