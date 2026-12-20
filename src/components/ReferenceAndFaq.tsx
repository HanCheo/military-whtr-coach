import { ChevronDownIcon } from './Icons';

const BRANCH_ROWS = [
  {
    branch: 'U.S. Army',
    directive: 'Army Directive 2026-13',
    effective: 'July 7, 2026',
    passRule: 'WHtR < 0.55 (≤ 0.5499)',
    fallback: 'None — legacy height/weight screening tables & multi-site taping rescinded',
    notes: 'Single navel waist circumference divided by standing height.',
  },
  {
    branch: 'U.S. Navy',
    directive: 'PRP Guide-4 (June 2026)',
    effective: 'June 2026',
    passRule: 'Step 1: WHtR ≤ 0.5499 auto-pass',
    fallback: 'Step 2 DoD Hodgdon-Beckett BCA if ≥ 0.55 (Male ≤ 26%, Female ≤ 36%)',
    notes: 'Clearing Step 1 eliminates neck/hip taping.',
  },
  {
    branch: 'U.S. Air Force',
    directive: 'PFRA 2026',
    effective: 'March 1, 2026',
    passRule: 'WHtR < 0.55 (20-pt component)',
    fallback: '≤ 0.49 = 20/20 pts; 0.50–0.54 tiered passing; ≥ 0.55 fail / high risk',
    notes: 'Body composition contributes directly to PFRA composite score.',
  },
  {
    branch: 'U.S. Marine Corps',
    directive: '2026 DoW Instruction 1308.03',
    effective: '2026',
    passRule: 'WHtR < 0.55',
    fallback: 'Service-specific follow-on body composition evaluation per unit order',
    notes: 'Applies standardized waist-to-height ratio threshold.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'What changed under Army Directive 2026-13 for the WHtR tape test?',
    a: 'Effective July 7, 2026, Army Directive 2026-13 establishes Waist-to-Height Ratio (navel waist in inches divided by standing height in inches) strictly under 0.55 (≤ 0.5499) as the body composition screening standard and rescinds legacy height/weight screening tables and multi-site circumference formulas.',
  },
  {
    q: 'How does the Navy BCA Step 1 WHtR and Step 2 fallback work?',
    a: 'Under Navy PRP Guide-4 (June 2026), sailors with WHtR ≤ 0.5499 achieve an automatic Step 1 pass without neck or hip taping. Only measurements at or above 0.55 proceed to Step 2 circumference body-fat estimation (DoD Hodgdon-Beckett formula: ≤ 26% male, ≤ 36% female).',
  },
  {
    q: 'How should I measure my navel waist accurately for MEPS or unit taping?',
    a: 'Measure first thing in the morning after using the restroom and before eating or drinking. Stand tall with feet together and arms relaxed at your sides. Wrap a flexible non-stretch tape horizontally across the navel parallel to the floor, breathe normally, and read the value at the end of a natural, unforced exhale without pulling the tape tight into the skin.',
  },
  {
    q: 'How fast can I safely drop waist inches before my MEPS ship date?',
    a: 'Realistic abdominal reduction runs 0.25 to 0.50 inches per week through a moderate calorie deficit, high protein, steady hydration, and Zone-2 cardio. An additional 0.3 to 0.7 inches of temporary GI bloat and water retention can be normalized safely during the final 7 days through sodium consistency and low-residue meals—never through dehydration or crash fasting.',
  },
];

export function ReferenceAndFaq() {
  return (
    <>
      <section id="reference" className="panel reference-section" aria-labelledby="ref-heading">
        <h2 id="ref-heading" className="section-title">
          2026 4-Branch Official WHtR Reference
        </h2>
        <p className="section-sub">
          Side-by-side summary of 2026 policy directives, pass thresholds, and fallback rules across services.
        </p>

        <div className="table-scroll">
          <table className="ref-table">
            <thead>
              <tr>
                <th>Branch</th>
                <th>Directive / Policy</th>
                <th>Effective</th>
                <th>Pass Threshold</th>
                <th>Fallback / Scoring Rule</th>
              </tr>
            </thead>
            <tbody>
              {BRANCH_ROWS.map((row) => (
                <tr key={row.branch}>
                  <td><strong>{row.branch}</strong></td>
                  <td>{row.directive}</td>
                  <td className="tabular-nums">{row.effective}</td>
                  <td className="tabular-nums"><strong>{row.passRule}</strong></td>
                  <td>{row.fallback}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="faq" className="panel faq-section" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="section-title">
          2026 WHtR &amp; MEPS Tape-Test FAQ
        </h2>
        <div className="faq-list">
          {FAQ_ITEMS.map((item) => (
            <details key={item.q} className="faq-item">
              <summary className="faq-summary">
                <span>{item.q}</span>
                <ChevronDownIcon className="icon-xs faq-chevron" />
              </summary>
              <p className="faq-answer">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <p>
          <strong>PassTape</strong> — Independent readiness &amp; nutrition planning calculator for U.S. service members and MEPS applicants. Not affiliated with or endorsed by the Department of Defense, U.S. Army, U.S. Navy, U.S. Air Force, U.S. Marine Corps, or MEPCOM.
        </p>
        <p>
          Educational planning tool only—not medical advice. Always verify current command/MEPS body composition procedures with your unit CFL, NCOIC, or recruiter, and consult a qualified clinician before starting an aggressive calorie deficit.
        </p>
      </footer>
    </>
  );
}
