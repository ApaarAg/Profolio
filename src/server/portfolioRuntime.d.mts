import type { IncomingMessage } from 'http';

export type ContactDeliveryMode = 'email' | 'webhook' | 'stored' | 'ephemeral';

export interface HealthPayload {
  ok: true;
  chatConfigured: boolean;
  contactEmailConfigured: boolean;
}

export type ContactSubmissionResult =
  | {
      status: number;
      body: {
        ok: true;
        id: string;
        receivedAt: string;
        deliveredVia: ContactDeliveryMode;
        emailConfigured: boolean;
      };
    }
  | {
      status: number;
      body: {
        ok: false;
        error: string;
      };
    };

export type ChatSubmissionResult =
  | {
      status: 200;
      body: {
        reply: string;
        model: string;
        requestId: string;
      };
    }
  | {
      status: 400;
      body: {
        error: string;
      };
    }
  | {
      status: 503;
      body: {
        error: string;
        requestId?: string;
      };
    };

export const PORTFOLIO_SYSTEM_INSTRUCTION: string;
export function getHealthPayload(): HealthPayload;
export function readJsonBody(req: IncomingMessage & { body?: unknown }): Promise<unknown>;
export function processContactSubmission(
  rawBody: unknown,
  baseDir?: string
): Promise<ContactSubmissionResult>;
export function processChatSubmission(rawBody: unknown): Promise<ChatSubmissionResult>;
export function isTransientModelError(err: unknown): boolean;
export function generateWithTimeout<T>(
  generate: (signal: AbortSignal) => Promise<T>,
  timeoutMs?: number
): Promise<T>;
export function validateChatPayload(body: unknown):
  | { ok: true; message: string; history: Array<{ role: 'user' | 'model'; text: string }> }
  | { ok: false; error: string };
export function validateContactPayload(body: unknown):
  | { ok: true; data: { name: string; email: string; topic: string; message: string } }
  | { ok: false; error: string };
