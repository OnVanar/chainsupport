'use client';

import {
  ArrowSquareOut,
  Bank,
  Check,
  Copy,
  Headset,
  ShieldCheck,
  Wallet,
  X,
} from '@phosphor-icons/react';
import React, { useMemo, useState } from 'react';

type HoldingLocation = 'self-custody' | 'exchange';
type Topic = 'migration-status' | 'exchange-status' | 'wallet-safety' | 'other';

type Props = {
  officialSite: string;
  announcementArchive: string;
  lastVerified: string;
};

type SupportResult = {
  caseId: string;
  delivered: boolean;
  createdAt: string;
};

const steps = [
  ['1', 'Prepare', 'Review what to expect.'],
  ['2', 'Await official portal', 'No action is needed yet.'],
  ['3', 'Follow the verified path', 'Use the official portal when published.'],
  ['4', 'Confirm completion', 'Keep the official receipt.'],
] as const;

export function ChainSupportExperience({ officialSite, announcementArchive, lastVerified }: Props) {
  const [holding, setHolding] = useState<HoldingLocation | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [topic, setTopic] = useState<Topic>('migration-status');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SupportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const verifiedDate = useMemo(
    () =>
      new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(lastVerified)),
    [lastVerified],
  );

  function continueJourney() {
    if (!holding) return;
    setTopic(holding === 'exchange' ? 'exchange-status' : 'migration-status');
    setMessage(
      holding === 'exchange'
        ? 'Please confirm the current published migration status for exchange-held VANRY.'
        : 'Please confirm the current published migration status for self-custodied VANRY.',
    );
    setSupportOpen(true);
  }

  async function submitCase(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setResult(null);
    const response = await fetch('/api/support', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ holdingLocation: holding ?? 'unknown', topic, message }),
    }).catch(() => null);
    const data = await response?.json().catch(() => null);
    setSubmitting(false);
    if (!response?.ok || !data?.caseId) {
      setError(data?.message ?? 'The case could not be prepared. Try again without wallet secrets.');
      return;
    }
    setResult(data as SupportResult);
  }

  async function copyCase() {
    if (!result) return;
    await navigator.clipboard.writeText(
      `ChainSupport case ${result.caseId}\nTopic: ${topic}\nHolding: ${holding ?? 'unknown'}\nMessage: ${message}`,
    );
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="ChainSupport home">
          <strong>VANAR</strong> CHAINSUPPORT
        </a>
        <nav aria-label="Primary navigation">
          <a className="active" href="#get-help">Get help</a>
          <a href="#migration-status">Migration status</a>
          <a href="#safety">Safety</a>
        </nav>
        <button className="primary compact" type="button" onClick={() => setSupportOpen(true)}>
          <Headset size={18} weight="regular" /> Contact human support
        </button>
      </header>

      <section className="status-rail" id="top" aria-label="Current migration status">
        <span>{verifiedDate}</span>
        <strong>Official migration status: Await official portal</strong>
        <span>We will never DM you first.</span>
        <a href={officialSite} target="_blank" rel="noreferrer">
          Official Vanar site <ArrowSquareOut size={13} />
        </a>
      </section>

      <section className="hero" id="get-help">
        <p className="eyebrow">The verified journey</p>
        <h1>Your safe path through migration.</h1>
        <p className="dek">Clear steps. Official sources. No rush. Protect your VANRY by waiting for verified instructions.</p>
      </section>

      <section className="journey" id="migration-status" aria-label="Migration journey">
        {steps.map(([number, label, description], index) => (
          <div className={`step ${index === 1 ? 'current' : ''}`} key={number}>
            <div className="step-line" aria-hidden="true" />
            <span className="step-number">{number}</span>
            <strong>{label}</strong>
            <p>{description}</p>
            {index === 1 ? <em>Current step</em> : null}
          </div>
        ))}
      </section>

      <section className="decision" aria-labelledby="holding-title">
        <h2 id="holding-title">Where do you hold VANRY?</h2>
        <div className="holding-grid">
          <button
            type="button"
            className={holding === 'self-custody' ? 'selected' : ''}
            aria-pressed={holding === 'self-custody'}
            onClick={() => setHolding('self-custody')}
          >
            <Wallet size={32} weight="regular" />
            <span><strong>Self-custody wallet</strong><small>I hold VANRY in a wallet I control.</small></span>
            {holding === 'self-custody' ? <Check className="choice-check" size={18} weight="bold" /> : null}
          </button>
          <button
            type="button"
            className={holding === 'exchange' ? 'selected' : ''}
            aria-pressed={holding === 'exchange'}
            onClick={() => setHolding('exchange')}
          >
            <Bank size={32} weight="regular" />
            <span><strong>Exchange</strong><small>I hold VANRY on an exchange.</small></span>
            {holding === 'exchange' ? <Check className="choice-check" size={18} weight="bold" /> : null}
          </button>
        </div>
        <button className="primary continue" type="button" disabled={!holding} onClick={continueJourney}>Continue</button>
        <div className="secondary-actions">
          <button type="button" onClick={() => { setHolding(null); setSupportOpen(true); }}>Ask a different question</button>
          <button type="button" onClick={() => setSupportOpen(true)}>Talk to a human now</button>
        </div>
      </section>

      <section className="ledger" aria-label="Verification record">
        <div><span>Current official status</span><strong>Await official portal</strong><small>No action needed at this time.</small></div>
        <div><span>Source</span><strong>Official Vanar announcements</strong><a href={announcementArchive} target="_blank" rel="noreferrer">View announcement archive</a></div>
        <div><span>Last verified (UTC)</span><strong>{verifiedDate}</strong><small>Pending owner confirmation for newer facts.</small></div>
        <div><span>Correction history</span><strong>0 published corrections</strong><small>Changes remain visible.</small></div>
      </section>

      <footer id="safety">
        <ShieldCheck size={26} weight="regular" />
        <p><strong>Safety first.</strong> ChainSupport will never ask for a seed phrase, private key, or wallet export. If unsure, stop and contact a human.</p>
        <button className="primary compact" type="button" onClick={() => setSupportOpen(true)}><Headset size={18} /> Contact human support</button>
      </footer>

      {supportOpen ? (
        <div className="dialog-backdrop" role="presentation">
          <section className="support-dialog" role="dialog" aria-modal="true" aria-labelledby="support-title">
            <button className="dialog-close" type="button" aria-label="Close support form" onClick={() => setSupportOpen(false)}><X size={20} /></button>
            <p className="eyebrow">Human support handoff</p>
            <h2 id="support-title">Prepare a safe support case.</h2>
            <p>Never include a seed phrase, private key, wallet export, or one-time code.</p>
            {result ? (
              <div className="case-result" aria-live="polite">
                <Check size={28} weight="bold" />
                <div><strong>{result.delivered ? 'Case delivered' : 'Case prepared locally'}</strong><span>{result.caseId}</span></div>
                <button type="button" onClick={copyCase}><Copy size={17} /> Copy case packet</button>
              </div>
            ) : (
              <form onSubmit={submitCase}>
                <label>Topic
                  <select value={topic} onChange={(event) => setTopic(event.target.value as Topic)}>
                    <option value="migration-status">Migration status</option>
                    <option value="exchange-status">Exchange status</option>
                    <option value="wallet-safety">Wallet safety</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label>Question or issue
                  <textarea value={message} onChange={(event) => setMessage(event.target.value)} minLength={10} maxLength={2000} required />
                </label>
                {error ? <p className="form-error" role="alert">{error}</p> : null}
                <button className="primary" type="submit" disabled={submitting}>{submitting ? 'Preparing case…' : 'Prepare support case'}</button>
              </form>
            )}
          </section>
        </div>
      ) : null}
    </main>
  );
}
