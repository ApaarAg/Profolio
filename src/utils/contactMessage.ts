export interface ContactPayload {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export function validateContactPayload(body: unknown):
  | {
      ok: true;
      data: ContactPayload;
    }
  | {
      ok: false;
      error: string;
    } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const raw = body as Record<string, unknown>;
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const email = typeof raw.email === 'string' ? raw.email.trim() : '';
  const topic = typeof raw.topic === 'string' ? raw.topic.trim() : '';
  const message = typeof raw.message === 'string' ? raw.message.trim() : '';

  if (!name) {
    return { ok: false, error: 'Please enter your name.' };
  }
  if (name.length > 120) {
    return { ok: false, error: 'Name must be 120 characters or fewer.' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  if (topic.length > 160) {
    return { ok: false, error: 'Topic must be 160 characters or fewer.' };
  }

  if (!message && !topic) {
    return { ok: false, error: 'Please enter a topic or message before sending.' };
  }

  if (message.length > 2000) {
    return { ok: false, error: 'Message must be 2000 characters or fewer.' };
  }

  return {
    ok: true,
    data: {
      name,
      email,
      topic: topic || 'Portfolio Inquiry',
      message: message || topic,
    },
  };
}

export function buildMailtoHref(payload: ContactPayload, recipient = 'apaaragarwal117@gmail.com'): string {
  const subject = encodeURIComponent(`[Portfolio] ${payload.topic || 'Direct Inquiry'} — ${payload.name}`);
  const body = encodeURIComponent(
    `From: ${payload.name} (${payload.email})\nTopic: ${payload.topic || 'Portfolio Inquiry'}\n\n${payload.message}`
  );
  return `mailto:${recipient}?subject=${subject}&body=${body}`;
}

export function isTransientModelError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  if (
    msg.includes('api_key_invalid') ||
    msg.includes('permission_denied') ||
    msg.includes('403') ||
    msg.includes('400')
  ) {
    return false;
  }
  return (
    msg.includes('503') ||
    msg.includes('500') ||
    msg.includes('429') ||
    msg.includes('high demand') ||
    msg.includes('unavailable') ||
    msg.includes('resource_exhausted') ||
    msg.includes('timed out') ||
    msg.includes('timeout') ||
    msg.includes('404') ||
    msg.includes('not_found')
  );
}
