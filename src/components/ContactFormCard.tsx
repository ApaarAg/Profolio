import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, CircleAlert, Loader2, SendHorizontal } from 'lucide-react';
import { validateContactPayload, type ContactPayload } from '../utils/contactMessage';
import { EDITORIAL_EASE } from './ui/MotionPrimitives';

interface ContactReceipt {
  id: string;
  receivedAt: string;
  deliveredVia: 'email' | 'webhook' | 'stored' | 'ephemeral';
  payload: ContactPayload;
}

interface ContactFormCardProps {
  idPrefix: string;
  compact?: boolean;
}

export function ContactFormCard({ idPrefix, compact = false }: ContactFormCardProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ContactReceipt | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const validated = validateContactPayload({ name, email, topic, message });
    if (!validated.ok) {
      setFormError(validated.error);
      return;
    }

    setFormError('');
    setSubmitting(true);

    try {
      const resp = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated.data),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        setFormError(data.error || 'Unable to send your message right now. Please try again.');
        return;
      }

      const deliveredVia =
        data.deliveredVia === 'email' ||
        data.deliveredVia === 'webhook' ||
        data.deliveredVia === 'stored' ||
        data.deliveredVia === 'ephemeral'
          ? data.deliveredVia
          : 'stored';

      setReceipt({
        id: String(data.id || 'saved'),
        receivedAt: String(data.receivedAt || new Date().toISOString()),
        deliveredVia,
        payload: validated.data,
      });
      if (deliveredVia === 'email' || deliveredVia === 'webhook') {
        setName('');
        setEmail('');
        setTopic('');
        setMessage('');
      }
    } catch {
      setFormError("Network error. Your message wasn't sent. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    const wasEmailed = receipt.deliveredVia === 'email';
    const wasDelivered =
      wasEmailed || receipt.deliveredVia === 'webhook';
    const receiptSummary = wasEmailed
      ? 'was emailed to Apaar successfully'
      : receipt.deliveredVia === 'webhook'
        ? 'was delivered successfully'
        : receipt.deliveredVia === 'ephemeral'
          ? 'could not be sent by email and may not be saved permanently'
          : 'was saved on the server, but the email could not be sent';

    return (
      <motion.div
        className="modal-success ct-receipt"
        role="status"
        aria-live="polite"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
      >
        <div className="vm-inline-icon-btn ct-receipt-head">
          {wasDelivered ? (
            <CheckCircle2 size={16} strokeWidth={2} aria-hidden="true" />
          ) : (
            <CircleAlert size={16} strokeWidth={2} aria-hidden="true" />
          )}
          <strong>
            {wasEmailed
              ? 'Email sent successfully.'
              : wasDelivered
                ? 'Message sent successfully.'
                : 'Email could not be sent.'}
          </strong>
        </div>
        <p className="ct-receipt-body">
          Thank you, {receipt.payload.name}. Your note regarding{' '}
          <strong>{receipt.payload.topic}</strong> {receiptSummary} (ref{' '}
          <span className="tabular">{receipt.id}</span>).
        </p>
        <div className="ct-receipt-actions">
          <button
            type="button"
            className="rv-text-action"
            onClick={() => {
              setReceipt(null);
              setFormError('');
            }}
          >
            {wasDelivered ? 'Send another message' : 'Try again'}
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className={compact ? 'ct-form-stack' : 'ct-form-grid'}>
        <div className="modal-field">
          <label className="modal-label" htmlFor={`${idPrefix}-name`}>
            Your name
          </label>
          <input
            className="modal-input"
            id={`${idPrefix}-name`}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Priya Nair"
            maxLength={120}
            required
          />
        </div>

        <div className="modal-field">
          <label className="modal-label" htmlFor={`${idPrefix}-email`}>
            Email address
          </label>
          <input
            className="modal-input"
            id={`${idPrefix}-email`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="priya@organization.com"
            maxLength={254}
            required
          />
        </div>
      </div>

      <div className="modal-field">
        <label className="modal-label" htmlFor={`${idPrefix}-topic`}>
          Topic
        </label>
        <input
          className="modal-input"
          id={`${idPrefix}-topic`}
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="AI/ML engineering role, research, or Pramana / SURE"
          maxLength={160}
        />
      </div>

      <div className="modal-field">
        <label className="modal-label" htmlFor={`${idPrefix}-message`}>
          Message
        </label>
        <textarea
          className="modal-input modal-textarea"
          id={`${idPrefix}-message`}
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share context, timeline, or how you would like to collaborate..."
          maxLength={2000}
          required
        />
      </div>

      {formError && (
        <div className="modal-error" role="alert">
          {formError}
        </div>
      )}

      <button
        type="submit"
        className="modal-submit vm-inline-icon-btn ct-submit-btn"
        disabled={submitting}
      >
        {submitting ? (
          <>
            <Loader2 size={14} className="vm-spin" aria-hidden="true" />
            <span>Sending...</span>
          </>
        ) : (
          <>
            <span>Send Message</span>
            <SendHorizontal size={14} strokeWidth={2} aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
