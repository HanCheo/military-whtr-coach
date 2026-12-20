import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../lib/analytics';
import { BRANCHES, type BranchId } from '../lib/whtr';
import { CheckCircleIcon, CloseIcon } from './Icons';

export interface PricingTier {
  id: 'weekly' | 'meps_8wk' | 'annual';
  name: string;
  price: string;
  cadence: string;
  audience: string;
  recommended?: boolean;
  checkoutUrl?: string;
  bullets: string[];
}

function cleanEnvUrl(val: string | undefined): string | undefined {
  const trimmed = val?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

const PRICING_TIERS: PricingTier[] = [
  {
    id: 'weekly',
    name: 'Weekly Pass',
    price: '$6.99',
    cadence: 'per week',
    audience: 'Short-notice weigh-in or final 14-day crunch',
    checkoutUrl: cleanEnvUrl(import.meta.env.VITE_CHECKOUT_WEEKLY),
    bullets: [
      'Full 4-branch WHtR & Step 2 BCA readiness alerts',
      'Final 7-day de-bloat reminders & morning tape log',
      'Cancel anytime right after passing inspection',
    ],
  },
  {
    id: 'meps_8wk',
    name: '8-Week MEPS Ship Pass',
    price: '$19.99',
    cadence: 'one-time',
    audience: 'Recruits preparing for MEPS & initial ship date',
    checkoutUrl: cleanEnvUrl(import.meta.env.VITE_CHECKOUT_SHIP_PASS),
    bullets: [
      '8-week progressive calorie, macro, and Zone-2 pacing',
      'Offline PWA access + printable recruiter/ship checklist',
      'Zero recurring billing while in basic training',
    ],
  },
  {
    id: 'annual',
    name: 'Annual Active / Reserve',
    price: '$29.99',
    cadence: 'per year',
    audience: 'Covers semi-annual ABCP, BCA & PFRA cycles year-round',
    recommended: true,
    checkoutUrl: cleanEnvUrl(import.meta.env.VITE_CHECKOUT_ANNUAL),
    bullets: [
      'Year-round off-season maintenance & pre-test cut mode',
      'Multi-cycle waist trajectory history & PFRA 20-pt tracking',
      'Web-direct Pro access across desktop, iOS & Android PWA',
    ],
  },
];

const WAITLIST_STORAGE_KEY = 'passtape_waitlist_v1';

interface PricingWaitlistProps {
  currentBranch: BranchId;
}

export function PricingWaitlist({ currentBranch }: PricingWaitlistProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedTier, setSelectedTier] = useState<PricingTier | null>(null);
  const [email, setEmail] = useState('');
  const [branch, setBranch] = useState<BranchId>(currentBranch);
  const [testMonth, setTestMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setBranch(currentBranch);
  }, [currentBranch]);

  const handleSelectTier = (tier: PricingTier) => {
    trackEvent('passtape_plan_select', {
      plan_id: tier.id,
      plan_name: tier.name,
      price_label: `${tier.price} ${tier.cadence}`,
      branch: currentBranch,
      checkout_mode: tier.checkoutUrl ? 'web_direct' : 'waitlist',
    });

    if (tier.checkoutUrl) {
      window.open(tier.checkoutUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setSelectedTier(tier);
    setSubmitted(false);
    setErrorMsg(null);
    dialogRef.current?.showModal();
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

    try {
      const existingRaw = localStorage.getItem(WAITLIST_STORAGE_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(
        WAITLIST_STORAGE_KEY,
        JSON.stringify([...(Array.isArray(existing) ? existing : []), payload]),
      );
    } catch {
      // Ignore storage failures
    }

    const endpoint = cleanEnvUrl(import.meta.env.VITE_WAITLIST_ENDPOINT);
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

  return (
    <section id="pricing" className="panel pricing-section" aria-labelledby="pricing-heading">
      <div className="section-header-row">
        <div>
          <h2 id="pricing-heading" className="section-title">
            PassTape Pro Plans — Web-Direct &amp; Early Access
          </h2>
          <p className="section-sub">
            The WHtR calculator, D-Day simulator, and local tracker above are free. Choose a plan for automated reminders, cross-device sync, and multi-cycle tracking.
          </p>
        </div>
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
                  <h3 className="tier-name">{tier.name}</h3>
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
                We logged your interest for <strong>{selectedTier?.name}</strong> ({BRANCHES[branch].name}, target month {testMonth}). Keep using the free web calculator and 7-day protocol anytime.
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
