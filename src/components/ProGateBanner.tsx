import { LockIcon } from './Icons';

interface ProGateBannerProps {
  title: string;
  description: string;
  onUnlock: () => void;
  onEnableDemo: () => void;
}

export function ProGateBanner({
  title,
  description,
  onUnlock,
  onEnableDemo,
}: ProGateBannerProps) {
  return (
    <div className="pro-gate-banner no-print" role="region" aria-label={title}>
      <div className="pro-gate-copy">
        <div className="pro-gate-title-row">
          <LockIcon className="icon-xs shrink-0" />
          <strong>{title}</strong>
        </div>
        <p className="pro-gate-desc">{description}</p>
      </div>
      <div className="pro-gate-actions">
        <button type="button" className="btn-secondary btn-compact" onClick={onEnableDemo}>
          Preview Pro Mode (Demo)
        </button>
        <button type="button" className="btn-brass btn-compact" onClick={onUnlock}>
          Unlock PassTape Pro
        </button>
      </div>
    </div>
  );
}
