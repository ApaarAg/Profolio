import type { IncomingMessage, ServerResponse } from 'http';
import { processContactSubmission, readJsonBody } from '../src/server/portfolioRuntime.mjs';

type ReqWithBody = IncomingMessage & { body?: unknown };

export default async function handler(req: ReqWithBody, res: ServerResponse) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }));
    return;
  }

  try {
    const rawBody = await readJsonBody(req);
    const result = await processContactSubmission(rawBody);
    res.statusCode = result.status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(result.body));
  } catch {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: false, error: 'Invalid request payload.' }));
  }
}
