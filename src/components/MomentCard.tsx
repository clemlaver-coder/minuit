import type { CSSProperties } from 'react';
import { CATEGORIES } from '../constants';
import {
  formatClock,
  formatCountdownLabel,
  formatMomentDate,
  getTimeParts,
  pad2,
} from '../lib/time';
import type { MomentEvent } from '../types';
import {
  CalendarIcon,
  CATEGORY_ICONS,
  CheckIcon,
  PencilIcon,
  TrashIcon,
} from './Icons';

interface MomentCardProps {
  event: MomentEvent;
  now: number;
  isDeleting: boolean;
  onRequestDelete: (id: string) => void;
  onCancelDelete: () => void;
  onConfirmDelete: (id: string) => void;
  onEdit: (id: string) => void;
}

export function MomentCard({
  event,
  now,
  isDeleting,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
  onEdit,
}: MomentCardProps) {
  const meta = CATEGORIES[event.category];
  const CategoryIcon = CATEGORY_ICONS[event.category];
  const isPast = event.target <= now;
  const parts = getTimeParts(event.target - now);
  const style = {
    '--accent': meta.accent,
    '--accent-soft': meta.soft,
  } as CSSProperties;

  return (
    <article
      className={`moment-card${isPast ? ' is-past' : ''}${isDeleting ? ' is-confirming' : ''}`}
      style={style}
    >
      <div className="moment-top">
        <span className="moment-icon">
          <CategoryIcon size={24} />
        </span>
        <div className="moment-heading">
          <span className="moment-category">{meta.cardLabel}</span>
          <h3 className="moment-title">{event.title}</h3>
        </div>
        {!isDeleting && (
          <div className="moment-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => onEdit(event.id)}
              aria-label={`Modifier : ${event.title}`}
              title="Modifier"
            >
              <PencilIcon size={17} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-danger"
              onClick={() => onRequestDelete(event.id)}
              aria-label={`Supprimer : ${event.title}`}
              title="Supprimer"
            >
              <TrashIcon size={17} />
            </button>
          </div>
        )}
      </div>

      {isDeleting ? (
        <div
          className="confirm-row"
          onKeyDown={(keyEvent) => {
            if (keyEvent.key === 'Escape') onCancelDelete();
          }}
        >
          <span className="confirm-text">Supprimer ce moment ?</span>
          <div className="confirm-actions">
            <button type="button" className="btn-ghost" onClick={onCancelDelete}>
              Annuler
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => onConfirmDelete(event.id)}
              autoFocus
            >
              Supprimer
            </button>
          </div>
        </div>
      ) : (
        <div className="moment-footer">
          <div className="moment-date">
            <CalendarIcon size={15} />
            <span>
              {formatMomentDate(event.target)}{' '}
              <span className="date-dot" aria-hidden="true">
                ·
              </span>{' '}
              {formatClock(event.target)}
            </span>
          </div>

          {isPast ? (
            <span className="past-badge">
              <CheckIcon size={14} />
              Terminé
            </span>
          ) : (
            <div
              className="mini-countdown"
              role="timer"
              aria-live="off"
              aria-label={`Temps restant : ${formatCountdownLabel(parts)}.`}
            >
              <span className="mini-unit">
                <span className="mini-num">{pad2(parts.days)}</span>
                <span className="mini-label">j</span>
              </span>
              <span className="mini-unit">
                <span className="mini-num">{pad2(parts.hours)}</span>
                <span className="mini-label">h</span>
              </span>
              <span className="mini-unit">
                <span className="mini-num">{pad2(parts.minutes)}</span>
                <span className="mini-label">min</span>
              </span>
              <span className="mini-unit">
                <span key={parts.seconds} className="mini-num tick">
                  {pad2(parts.seconds)}
                </span>
                <span className="mini-label">s</span>
              </span>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
