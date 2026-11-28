import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { GRADE_INFO, GRADE_ORDER } from '../lib/kb';
import { useStore } from '../lib/store';
import type { Grade } from '../lib/types';
import { countdown, formatIDR } from '../lib/utils';
import { Icon, type IconName } from './Icon';

export function GradeBadge({ grade, size }: { grade: Grade; size?: 'sm' | 'lg' }) {
  const info = GRADE_INFO[grade];
  return (
    <span className={`grade-badge grade-${info.tone} ${size === 'lg' ? 'grade-badge-lg' : ''}`}>
      <strong>{grade}</strong>
      <span>{info.condition}</span>
    </span>
  );
}

export function GradeChip({ grade, showPurpose = false }: { grade: Grade; showPurpose?: boolean }) {
  const info = GRADE_INFO[grade];
  return (
    <span className={`grade-chip grade-${info.tone}`}>
      <span className="dot" />
      Grade {grade}
      {showPurpose ? ` · ${info.purpose}` : ''}
    </span>
  );
}

export function DiscountPill({ grade }: { grade: Grade }) {
  const factor = GRADE_INFO[grade].factor;
  if (factor >= 1) {
    return <span className="pill pill-quiet">Harga normal</span>;
  }
  return <span className="pill pill-save">Hemat {Math.round((1 - factor) * 100)}%</span>;
}

export function RescueTimer({
  to,
  grade,
  showLabel = false,
  compact = false,
}: {
  to: number;
  grade?: Grade;
  showLabel?: boolean;
  compact?: boolean;
}) {
  const { clockOffset } = useStore();
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setTick((v) => v + 1), 1000);
    return () => window.clearInterval(t);
  }, []);
  const remaining = to - (Date.now() + clockOffset);
  const c = countdown(remaining);
  // Grade E adalah jalur terakhir (pakan/kompos): tidak ada grade berikutnya,
  // jadi timer ditutup walau stok masih tersedia.
  const closed = grade === 'E' || c.expired;
  const tone = closed ? 'expired' : c.hours <= 6 ? 'critical' : c.hours <= 24 ? 'warn' : 'calm';
  return (
    <span className={`rescue rescue-${tone} ${compact ? 'rescue-compact' : ''}`}>
      <Icon name="clock" size={compact ? 13 : 15} />
      {showLabel && <span className="rescue-label">Food Rescue</span>}
      <strong>{closed ? 'Tutup' : c.text}</strong>
    </span>
  );
}

export function ScoreRing({ score, grade, size = 116 }: { score: number; grade: Grade; size?: number }) {
  const r = 48;
  const c = 2 * Math.PI * r;
  const info = GRADE_INFO[grade];
  return (
    <div className={`score-ring grade-${info.tone}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120">
        <circle className="score-track" cx="60" cy="60" r={r} />
        <circle
          className="score-value"
          cx="60"
          cy="60"
          r={r}
          strokeDasharray={`${(c * Math.max(0, Math.min(100, score))) / 100} ${c}`}
        />
      </svg>
      <div className="score-center">
        <strong>{Math.round(score)}</strong>
        <span>Health Score</span>
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
  width = 520,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  eyebrow?: string;
  children: ReactNode;
  width?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal-card"
        style={{ maxWidth: width }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <button className="modal-close icon-btn" onClick={onClose} aria-label="Tutup">
          <Icon name="close" size={18} />
        </button>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        {title && <h2 className="modal-title">{title}</h2>}
        {children}
      </div>
    </div>
  );
}

export function EmptyState({
  icon = 'package',
  title,
  text,
  action,
}: {
  icon?: IconName;
  title: string;
  text: string;
  action?: { label: string; to: string };
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name={icon} size={26} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        <Link className="btn btn-primary btn-sm" to={action.to}>
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: { label: string; to: string };
}) {
  return (
    <div className="section-header">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {subtitle && <p className="section-sub">{subtitle}</p>}
      </div>
      {action && (
        <Link className="link-arrow" to={action.to}>
          {action.label}
          <Icon name="arrow-right" size={16} />
        </Link>
      )}
    </div>
  );
}

export function GradeScale() {
  return (
    <div className="grade-scale">
      {GRADE_ORDER.map((grade) => {
        const info = GRADE_INFO[grade];
        return (
          <div key={grade} className={`grade-scale-item grade-${info.tone}`}>
            <span className="grade-scale-letter">{grade}</span>
            <div>
              <strong>{info.condition}</strong>
              <span>{info.purpose}</span>
            </div>
            <span className="grade-scale-price">
              {info.factor === 1 ? 'Normal' : `${Math.round((1 - info.factor) * 100)}% off`}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function Price({
  basePrice,
  grade,
  size,
}: {
  basePrice: number;
  grade: Grade;
  size?: 'lg';
}) {
  const factor = GRADE_INFO[grade].factor;
  const price = Math.round((basePrice * factor) / 100) * 100;
  return (
    <div className={`price ${size === 'lg' ? 'price-lg' : ''}`}>
      <strong>{formatIDR(price)}</strong>
      <span>/kg</span>
      {factor < 1 && <s>{formatIDR(basePrice)}</s>}
    </div>
  );
}
