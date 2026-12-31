import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { TripoClient, TripoError } from './tripo-client.mjs';

async function loadEnv() {
  try {
    const text = await readFile('.env', 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const i = line.indexOf('=');
      if (i > 0 && !line.trim().startsWith('#') && !process.env[line.slice(0, i).trim()]) {
        process.env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
      }
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

await loadEnv();
const client = new TripoClient({
  apiKey: process.env.TRIPO_API_KEY,
  baseUrl: process.env.TRIPO_BASE_URL || 'https://openapi.tripo3d.ai/v3'
});
const host = '127.0.0.1';
const port = Number(process.env.PORT || 8787);

function send(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

async function jsonBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://' + host + ':' + port);
    const parts = url.pathname.split('/').filter(Boolean);
    if (request.method === 'GET' && url.pathname === '/health') return send(response, 200, { ok: true });
    if (request.method === 'GET' && url.pathname === '/api/balance') return send(response, 200, await client.getBalance());
    if (request.method === 'POST' && url.pathname === '/api/text-to-model') {
      return send(response, 200, await client.createTextToModel(await jsonBody(request)));
    }
    if (request.method === 'GET' && parts[0] === 'api' && parts[1] === 'tasks' && parts[2]) {
      return send(response, 200, await client.getTask(parts[2]));
    }
    return send(response, 404, { error: 'Not found' });
  } catch (error) {
    const status = error instanceof TripoError ? 400 : 500;
    send(response, status, { error: error.message });
  }
});

server.listen(port, host, () => console.log('Tripo gateway: http://' + host + ':' + port));
