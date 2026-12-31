import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { EventForm } from './components/EventForm';
import {
  ArrowRightIcon,
  CalendarIcon,
  CATEGORY_ICONS,
  CheckIcon,
  ClockIcon,
  PlusIcon,
  SparklesIcon,
} from './components/Icons';
import { MomentCard } from './components/MomentCard';
import { CATEGORIES } from './constants';
import {
  formatClock,
  formatCompact,
  formatCountdownLabel,
  getTimeParts,
  pad2,
} from './lib/time';
import type { EventDraft, MomentEvent, MomentFilter } from './types';

const STORAGE_KEY = 'minuit.moments.v1';

function isCategory(value: unknown): value is MomentEvent['category'] {
  return value === 'anniversaire' || value === 'vacances' || value === 'autre';
}

function loadEvents(): MomentEvent[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const valid: MomentEvent[] = [];
    for (const item of parsed) {
      if (typeof item !== 'object' || item === null) continue;
      const record = item as Record<string, unknown>;
      if (
        typeof record.id === 'string' &&
        typeof record.title === 'string' &&
        typeof record.target === 'number' &&
        Number.isFinite(record.target) &&
        isCategory(record.category)
      ) {
        valid.push({
          id: record.id,
          title: record.title,
          category: record.category,
          target: record.target,
        });
      }
    }
    return valid;
  } catch {
    return [];
  }
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `moment-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [now, setNow] = useState<number>(() => Date.now());
  const [events, setEvents] = useState<MomentEvent[]>(loadEvents);
  const [filter, setFilter] = useState<MomentFilter>('upcoming');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  const formCardRef = useRef<HTMLDivElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  // Horloge calée sur le début de chaque seconde.
  useEffect(() => {
    let timeoutId = 0;
    const schedule = () => {
      const delay = 1000 - (Date.now() % 1000) + 12;
      timeoutId = window.setTimeout(() => {
        setNow(Date.now());
        schedule();
      }, delay);
    };
    schedule();
    return () => window.clearTimeout(timeoutId);
  }, []);

  // Les moments restent dans le navigateur, même après fermeture.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch {
      // Stockage indisponible : les moments restent en mémoire pour cette visite.
    }
  }, [events]);

  useEffect(() => {
    if (!toast) return;
    const timeoutId = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  const currentYear = new Date(now).getFullYear();
  const newYearLabel = currentYear + 1;
  const newYearTarget = new Date(currentYear + 1, 0, 1, 0, 0, 0, 0).getTime();
  const newYearRemaining = getTimeParts(newYearTarget - now);

  const upcoming = useMemo(
    () =>
      events
        .filter((event) => event.target > now)
        .sort((first, second) => first.target - second.target),
    [events, now],
  );
  const past = useMemo(
    () =>
      events
        .filter((event) => event.target <= now)
        .sort((first, second) => second.target - first.target),
    [events, now],
  );

  const editingEvent = editingId
    ? events.find((event) => event.id === editingId) ?? null
    : null;
  const nextEvent = upcoming[0] ?? null;
  const nextEventMeta = nextEvent ? CATEGORIES[nextEvent.category] : null;
  const nextEventRemaining = nextEvent
    ? getTimeParts(nextEvent.target - now)
    : null;
  const NextEventIcon = nextEvent
    ? CATEGORY_ICONS[nextEvent.category]
    : CalendarIcon;
  const nextEventStyle = nextEventMeta
    ? ({
        '--accent': nextEventMeta.accent,
        '--accent-soft': nextEventMeta.soft,
      } as CSSProperties)
    : undefined;

  const displayed = filter === 'upcoming' ? upcoming : past;
  const emptyCanCreate = filter === 'upcoming' || upcoming.length === 0;

  function revealForm() {
    const card = formCardRef.current;
    if (!card) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    titleInputRef.current?.focus({ preventScroll: true });
  }

  function handleCreate(draft: EventDraft) {
    setEvents((previous) => [...previous, { id: createId(), ...draft }]);
    setFilter('upcoming');
    setDeletingId(null);
    setToast({ id: Date.now(), text: `« ${draft.title} » a été ajouté.` });
  }

  function handleUpdate(id: string, draft: EventDraft) {
    setEvents((previous) =>
      previous.map((event) => (event.id === id ? { ...event, ...draft } : event)),
    );
    setEditingId(null);
    setFilter('upcoming');
    setDeletingId(null);
    setToast({ id: Date.now(), text: `« ${draft.title} » a été mis à jour.` });
  }

  function handleCancelEdit() {
    setEditingId(null);
  }

  function handleEdit(id: string) {
    setDeletingId(null);
    setEditingId(id);
    window.requestAnimationFrame(revealForm);
  }

  function handleRequestDelete(id: string) {
    setDeletingId(id);
  }

  function handleCancelDelete() {
    setDeletingId(null);
  }

  function handleConfirmDelete(id: string) {
    setEvents((previous) => previous.filter((event) => event.id !== id));
    setDeletingId(null);
    if (editingId === id) setEditingId(null);
    setToast({ id: Date.now(), text: 'Le moment a été supprimé.' });
  }

  return (
    <>
      <div className="backdrop" aria-hidden="true">
        <span className="orb orb-one" />
        <span className="orb orb-two" />
        <span className="orb orb-three" />
        <span className="stars" />
        <span className="grain" />
      </div>

      <div className="page" id="top">
        <header className="site-header">
          <a className="brand" href="#top" aria-label="Minuit, retour en haut">
            <span className="brand-mark" aria-hidden="true">
              <SparklesIcon size={18} />
            </span>
            <span className="brand-name">
              minuit<span className="brand-dot">.</span>
            </span>
          </a>

          <div className="header-actions">
            <div className="clock-pill" aria-hidden="true">
              <span className="clock-dot" />
              <span className="clock-label">Il est</span>
              <span className="clock-time">{formatClock(now)}</span>
            </div>
            <a className="moments-link" href="#moments">
              Mes moments
              <span className="moments-count">{events.length}</span>
            </a>
          </div>
        </header>

        <main>
          <section className="hero" aria-labelledby="hero-title">
            <div className="hero-copy">
              <div className="eyebrow-row">
                <span className="eyebrow-pill">
                  <span className="eyebrow-dot" aria-hidden="true" />
                  En direct
                </span>
                <span className="eyebrow-line" aria-hidden="true" />
                <span className="eyebrow-text">Chaque seconde compte</span>
              </div>

              <h1 className="hero-title" id="hero-title">
                <span className="title-top">
                  Nouvel <em>An</em>
                </span>
                <span className="title-year-row">
                  <span className="title-year">{newYearLabel}</span>
                  <SparklesIcon className="title-spark" size={52} />
                </span>
              </h1>

              <p className="hero-lede">
                Le Nouvel An approche. Égrenez les secondes, puis gardez aussi vos
                anniversaires, vos vacances et tous vos moments à venir sous les yeux.
              </p>

              <div
                className="countdown"
                role="timer"
                aria-live="off"
                aria-label={`Temps restant avant le Nouvel An ${newYearLabel} : ${formatCountdownLabel(newYearRemaining)}.`}
              >
                <div className="count-unit">
                  <span className="count-value">{pad2(newYearRemaining.days)}</span>
                  <span className="count-label">Jours</span>
                </div>
                <div className="count-unit">
                  <span className="count-value">{pad2(newYearRemaining.hours)}</span>
                  <span className="count-label">Heures</span>
                </div>
                <div className="count-unit">
                  <span className="count-value">{pad2(newYearRemaining.minutes)}</span>
                  <span className="count-label">Minutes</span>
                </div>
                <div className="count-unit is-accent">
                  <span className="count-value">
                    <span key={newYearRemaining.seconds} className="tick">
                      {pad2(newYearRemaining.seconds)}
                    </span>
                  </span>
                  <span className="count-label">Secondes</span>
                </div>
              </div>

              {nextEvent && nextEventMeta && nextEventRemaining ? (
                <div className="next-moment" style={nextEventStyle}>
                  <span className="next-icon">
                    <NextEventIcon size={20} />
                  </span>
                  <div className="next-body">
                    <span className="next-label">Prochain moment</span>
                    <span className="next-title">{nextEvent.title}</span>
                  </div>
                  <span
                    className="next-time"
                    aria-label={`Temps restant avant « ${nextEvent.title} » : ${formatCountdownLabel(nextEventRemaining)}.`}
                  >
                    {formatCompact(nextEventRemaining)}
                  </span>
                </div>
              ) : (
                <div className="next-moment next-moment-empty">
                  <span className="next-icon">
                    <CalendarIcon size={20} />
                  </span>
                  <div className="next-empty">
                    <p>Aucun autre moment prévu pour l’instant.</p>
                    <button type="button" onClick={revealForm}>
                      Ajoutez le vôtre
                      <ArrowRightIcon size={15} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="hero-form" ref={formCardRef}>
              <EventForm
                editingEvent={editingEvent}
                titleInputRef={titleInputRef}
                onCreate={handleCreate}
                onUpdate={handleUpdate}
                onCancelEdit={handleCancelEdit}
              />
            </div>
          </section>

          <section className="moments-section" id="moments" aria-labelledby="moments-title">
            <div className="section-head">
              <div>
                <span className="section-kicker">Votre agenda</span>
                <h2 className="section-title" id="moments-title">
                  Les moments à attendre
                </h2>
              </div>

              <div className="section-filters" role="group" aria-label="Filtrer les moments">
                <button
                  type="button"
                  className={`filter-btn${filter === 'upcoming' ? ' is-active' : ''}`}
                  aria-pressed={filter === 'upcoming'}
                  onClick={() => setFilter('upcoming')}
                >
                  À venir
                  <span className="filter-count">{upcoming.length}</span>
                </button>
                <button
                  type="button"
                  className={`filter-btn${filter === 'past' ? ' is-active' : ''}`}
                  aria-pressed={filter === 'past'}
                  onClick={() => setFilter('past')}
                >
                  Passés
                  <span className="filter-count">{past.length}</span>
                </button>
              </div>
            </div>

            {displayed.length > 0 ? (
              <div className="moments-grid">
                {displayed.map((event) => (
                  <MomentCard
                    key={event.id}
                    event={event}
                    now={now}
                    isDeleting={deletingId === event.id}
                    onRequestDelete={handleRequestDelete}
                    onCancelDelete={handleCancelDelete}
                    onConfirmDelete={handleConfirmDelete}
                    onEdit={handleEdit}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">
                  {filter === 'upcoming' ? (
                    <SparklesIcon size={26} />
                  ) : (
                    <ClockIcon size={26} />
                  )}
                </span>
                <h3>
                  {filter === 'upcoming'
                    ? 'Votre agenda est encore calme.'
                    : 'Rien dans le rétroviseur.'}
                </h3>
                <p>
                  {filter === 'upcoming'
                    ? 'Ajoutez un anniversaire, des vacances ou une soirée. On s’occupe de compter chaque seconde.'
                    : 'Les moments terminés apparaîtront ici, avec leur date et leur heure.'}
                </p>
                <button
                  type="button"
                  className="empty-btn"
                  onClick={emptyCanCreate ? revealForm : () => setFilter('upcoming')}
                >
                  {emptyCanCreate ? <PlusIcon size={17} /> : <ArrowRightIcon size={17} />}
                  {emptyCanCreate ? 'Créer un moment' : 'Voir les moments à venir'}
                </button>
              </div>
            )}
          </section>
        </main>

        <footer className="site-footer">
          <span>
            <strong>minuit.</strong> Chaque seconde compte.
          </span>
          <span>Vos moments restent privés, dans ce navigateur.</span>
        </footer>
      </div>

      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.id}>
            <span className="toast-icon" aria-hidden="true">
              <CheckIcon size={14} />
            </span>
            <span>{toast.text}</span>
          </div>
        )}
      </div>
    </>
  );
}
