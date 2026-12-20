import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../lib/analytics';
import {
  ANDROID_APK_RELEASE_URL,
  type EntitlementState,
  PRICING_TIERS,
  type PricingTier,
  handleTierPurchase,
  restoreProAccess,
} from '../lib/billing';
import { getStoredJson, saveStoredJson } from '../lib/kv';
import { BRANCHES, type BranchId } from '../lib/whtr';
import { CheckCircleIcon, CloseIcon, DownloadIcon, SmartphoneIcon } from './Icons';

const WAITLIST_STORAGE_KEY = 'passtape_waitlist_v1';

interface PricingWaitlistProps {
  currentBranch: BranchId;
  entitlement: EntitlementState;
  onToggleDemo: (enabled: boolean) => void;
  onEntitlementChange: (next: EntitlementState) => void;
}

export function PricingWaitlist({
  currentBranch,
  entitlement,
  onToggleDemo,
  onEntitlementChange,
}: PricingWaitlistProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedTier, setSelectedTier] = useState<PricingTier | null>(null);
  const [email, setEmail] = useState('');
  const [branch, setBranch] = useState<BranchId>(currentBranch);
  const [testMonth, setTestMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    setBranch(currentBranch);
  }, [currentBranch]);

  const handleSelectTier = (tier: PricingTier) => {
    const result = handleTierPurchase(tier, currentBranch);
    if (result.action === 'checkout_opened' || result.action === 'play_billing_ready') {
      setStatusNote(result.message);
      return;
    }

    setSelectedTier(tier);
    setSubmitted(false);
    setErrorMsg(null);
    dialogRef.current?.showModal();
  };

  const handleRestore = async () => {
    const res = await restoreProAccess();
    onEntitlementChange(res.state);
    setStatusNote(res.message);
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTier || !email.trim()) return;

    setSubmitting(true);
    setErrorMsg(null);

    const payload = {
      email: email.trim(),
      branch,
      testMonth,
      planId: selectedTier.id,
      planName: selectedTier.name,
      price: `${selectedTier.price} ${selectedTier.cadence}`,
      submittedAt: new Date().toISOString(),
    };

    const existing = getStoredJson<unknown[]>(WAITLIST_STORAGE_KEY, []);
    saveStoredJson(WAITLIST_STORAGE_KEY, [...(Array.isArray(existing) ? existing : []), payload]);

    const rawEndpoint = import.meta.env.VITE_WAITLIST_ENDPOINT?.trim();
    const endpoint = rawEndpoint && rawEndpoint.length > 0 ? rawEndpoint : undefined;
    if (endpoint) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error(`Submission returned HTTP ${res.status}`);
        }
      } catch (err) {
        setSubmitting(false);
        setErrorMsg(
          err instanceof Error
            ? `Saved locally, but remote waitlist endpoint failed: ${err.message}`
            : 'Saved locally, but remote waitlist submission failed.',
        );
        return;
      }
    }

    trackEvent('passtape_waitlist_submit', {
      plan_id: selectedTier.id,
      branch,
      test_month: testMonth,
    });
    setSubmitting(false);
    setSubmitted(true);
  };

  const isPro = entitlement.plan === 'pro';

  return (
    <section id="pricing" className="panel calculator-section pricing-section" aria-labelledby="pricing-heading">
      <div className="section-header-row">
        <div>
          <h1 id="pricing-heading" className="page-title">
            PassTape Pro Plans &amp; Android App
          </h1>
          <p className="lead-copy">
            The 4-branch WHtR calculator, D-Day simulator, and morning waist log remain free. Pro unlocks DFAC/PX meal swaps, natural-language food &amp; sodium logging, 7-day de-bloat checklist, and repeating coaching alerts.
          </p>
        </div>

        <div className="action-buttons no-print">
          <button
            type="button"
            className={entitlement.demoMode ? 'btn-brass btn-compact' : 'btn-secondary btn-compact'}
            onClick={() => onToggleDemo(!entitlement.demoMode)}
          >
            {entitlement.demoMode ? 'Exit Preview Pro Mode' : 'Preview Pro Mode (Demo)'}
          </button>
          <button type="button" className="btn-secondary btn-compact" onClick={handleRestore}>
            Restore Purchases
          </button>
        </div>
      </div>

      {isPro && (
        <div className="alert-banner alert-pass" role="status">
          <CheckCircleIcon className="icon-sm shrink-0" />
          <div>
            <strong>
              {entitlement.demoMode ? 'Preview Pro Mode (Demo) Active' : 'PassTape Pro Active'}
            </strong>{' '}
            — All Today meal swaps, natural-language food logging, 7-day de-bloat checklist, readiness export, and daily coaching reminders are unlocked on this device.
          </div>
        </div>
      )}

      {statusNote && (
        <p className="muted-sm status-feedback" role="status">
          {statusNote}
        </p>
      )}

      {/* Native Android APK Card */}
      <div className="android-card">
        <div className="android-card-copy">
          <div className="pro-gate-title-row">
            <SmartphoneIcon className="icon-sm shrink-0" />
            <strong>PassTape Android App (Offline + Local Push Reminders)</strong>
          </div>
          <p className="muted-sm">
            Install the Android APK from GitHub Releases for native morning waist and midday hydration notifications, offline DFAC/PX coaching, and local device persistence.
          </p>
        </div>
        <a
          href={ANDROID_APK_RELEASE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary btn-compact"
        >
          <DownloadIcon className="icon-xs" />
          Get Android APK
        </a>
      </div>

      <div className="pricing-grid">
        {PRICING_TIERS.map((tier) => {
          const isDirect = Boolean(tier.checkoutUrl);
          return (
            <article
              key={tier.id}
              className={`pricing-tier ${tier.recommended ? 'is-recommended' : ''}`}
            >
              <div className="tier-head">
                <div>
                  <h2 className="tier-name">{tier.name}</h2>
                  <p className="tier-audience">{tier.audience}</p>
                </div>
                {tier.recommended && <span className="rec-badge">Recommended</span>}
              </div>

              <div className="tier-price-row tabular-nums">
                <strong className="tier-price">{tier.price}</strong>
                <span className="tier-cadence">{tier.cadence}</span>
              </div>

              <ul className="tier-bullets">
                {tier.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>

              <button
                type="button"
                className={tier.recommended ? 'btn-primary full-width' : 'btn-secondary full-width'}
                onClick={() => handleSelectTier(tier)}
              >
                {isDirect ? `Start ${tier.name}` : `Join Waitlist — ${tier.name}`}
              </button>
            </article>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        className="waitlist-dialog"
        aria-labelledby="waitlist-modal-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeModal();
        }}
      >
        <div className="dialog-inner">
          <div className="dialog-header">
            <div>
              <h3 id="waitlist-modal-title" className="dialog-title">
                PassTape Pro Early Access Waitlist
              </h3>
              {selectedTier && (
                <p className="muted-sm">
                  Selected plan: <strong>{selectedTier.name}</strong> ({selectedTier.price} {selectedTier.cadence})
                </p>
              )}
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={closeModal}
              aria-label="Close waitlist modal"
            >
              <CloseIcon className="icon-sm" />
            </button>
          </div>

          {submitted ? (
            <div className="waitlist-success">
              <CheckCircleIcon className="icon-md text-pass" />
              <h4>Waitlist Spot Recorded</h4>
              <p>
                We logged your interest for <strong>{selectedTier?.name}</strong> ({BRANCHES[branch].name}, target month {testMonth}). Keep using the free calculator or toggle Preview Pro Mode anytime.
              </p>
              <button type="button" className="btn-primary" onClick={closeModal}>
                Back to PassTape
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="waitlist-form">
              <div className="field">
                <label htmlFor="waitlist-email">Email Address</label>
                <input
                  id="waitlist-email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-grid compact-grid">
                <div className="field">
                  <label htmlFor="waitlist-branch">Branch</label>
                  <select
                    id="waitlist-branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value as BranchId)}
                  >
                    <option value="army">U.S. Army</option>
                    <option value="navy">U.S. Navy</option>
                    <option value="airforce">U.S. Air Force</option>
                    <option value="usmc">U.S. Marine Corps</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="waitlist-month">Target Test Month</label>
                  <input
                    id="waitlist-month"
                    type="month"
                    value={testMonth}
                    onChange={(e) => setTestMonth(e.target.value)}
                    required
                  />
                </div>
              </div>

              {errorMsg && (
                <p className="error-text" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="dialog-actions">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Reserve Early Access'}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </section>
  );
}
