import {
  useEffect,
  useState,
  type CSSProperties,
  type FormEvent,
  type FocusEvent,
  type RefObject,
} from 'react';
import { CATEGORIES, CATEGORY_ORDER } from '../constants';
import {
  buildLocalTimestamp,
  pad2,
  toDateInputValue,
  toTimeInputValues,
} from '../lib/time';
import type { Category, EventDraft, MomentEvent } from '../types';
import {
  AlertIcon,
  ArrowRightIcon,
  CATEGORY_ICONS,
  CheckIcon,
  LockIcon,
  PencilIcon,
  SparklesIcon,
} from './Icons';

interface EventFormProps {
  editingEvent: MomentEvent | null;
  titleInputRef: RefObject<HTMLInputElement | null>;
  onCreate: (draft: EventDraft) => void;
  onUpdate: (id: string, draft: EventDraft) => void;
  onCancelEdit: () => void;
}

interface FormFields {
  title: string;
  category: Category;
  date: string;
  hours: string;
  minutes: string;
  seconds: string;
}

type TimeKey = 'hours' | 'minutes' | 'seconds';

function getDefaultFields(): FormFields {
  const tomorrow = new Date();
  tomorrow.setHours(20, 0, 0, 0);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return {
    title: '',
    category: 'anniversaire',
    date: toDateInputValue(tomorrow.getTime()),
    hours: '20',
    minutes: '00',
    seconds: '00',
  };
}

export function EventForm({
  editingEvent,
  titleInputRef,
  onCreate,
  onUpdate,
  onCancelEdit,
}: EventFormProps) {
  const [fields, setFields] = useState<FormFields>(() => getDefaultFields());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingEvent) {
      setFields({
        title: editingEvent.title,
        category: editingEvent.category,
        date: toDateInputValue(editingEvent.target),
        ...toTimeInputValues(editingEvent.target),
      });
    } else {
      setFields(getDefaultFields());
    }
    setError(null);
  }, [editingEvent]);

  function updateField<K extends keyof FormFields>(key: K, value: FormFields[K]) {
    setFields((previous) => ({ ...previous, [key]: value }));
    if (error) setError(null);
  }

  function handleTimeChange(key: TimeKey, rawValue: string) {
    const digits = rawValue.replace(/\D/g, '').slice(0, 2);
    updateField(key, digits);
  }

  function handleTimeBlur(key: TimeKey) {
    const max = key === 'hours' ? 23 : 59;
    setFields((previous) => {
      const raw = previous[key];
      const normalized =
        raw === '' ? '00' : pad2(Math.min(Math.max(Number(raw), 0), max));
      return { ...previous, [key]: normalized };
    });
  }

  function handleTimeFocus(event: FocusEvent<HTMLInputElement>) {
    event.currentTarget.select();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = fields.title.trim();
    if (!title) {
      setError('Donnez un nom à votre moment.');
      return;
    }
    if (!fields.date) {
      setError('Choisissez une date.');
      return;
    }
    if (
      fields.hours.trim() === '' ||
      fields.minutes.trim() === '' ||
      fields.seconds.trim() === ''
    ) {
      setError('Indiquez une heure complète : heures, minutes et secondes.');
      return;
    }

    const target = buildLocalTimestamp(
      fields.date,
      fields.hours,
      fields.minutes,
      fields.seconds,
    );
    if (target === null) {
      setError(
        'Vérifiez la date et l’heure : heures de 0 à 23, minutes et secondes de 0 à 59.',
      );
      return;
    }
    if (target <= Date.now()) {
      setError('Ce moment est déjà passé. Choisissez une date et une heure à venir.');
      return;
    }

    const draft: EventDraft = { title, category: fields.category, target };

    if (editingEvent) {
      onUpdate(editingEvent.id, draft);
      setError(null);
      return;
    }

    onCreate(draft);
    setFields(getDefaultFields());
    setError(null);
  }

  const isEditing = editingEvent !== null;

  return (
    <section className="event-form-card" aria-labelledby="form-title">
      <div className="form-inner">
        <div className="form-head">
          <div>
            <span className="form-kicker">
              {isEditing ? <PencilIcon size={13} /> : <SparklesIcon size={13} />}
              {isEditing ? 'Modification en cours' : 'Votre agenda'}
            </span>
            <h2 className="form-title" id="form-title">
              {isEditing ? 'Modifier ce moment' : 'Ajoutez un moment'}
            </h2>
            <p className="form-sub">
              {isEditing
                ? 'Ajustez le nom, la date ou l’heure, puis enregistrez.'
                : 'Anniversaire, vacances, retrouvailles… Choisissez le jour et l’heure exacte.'}
            </p>
          </div>
          <span className="form-mark" aria-hidden="true">
            <SparklesIcon size={20} />
          </span>
        </div>

        <form className="event-form" onSubmit={handleSubmit} noValidate>
          <div className="form-body">
            <div className="field">
              <label className="field-label" htmlFor="event-title">
                Le moment
              </label>
              <input
                ref={titleInputRef}
                id="event-title"
                className="text-input"
                type="text"
                name="title"
                value={fields.title}
                onChange={(event) => updateField('title', event.target.value)}
                placeholder="L’anniversaire de Léa"
                maxLength={60}
                autoComplete="off"
              />
            </div>

            <div className="field">
              <span className="field-label" id="category-label">
                Type de moment
              </span>
              <div
                className="category-group"
                role="group"
                aria-labelledby="category-label"
              >
                {CATEGORY_ORDER.map((category) => {
                  const meta = CATEGORIES[category];
                  const Icon = CATEGORY_ICONS[category];
                  const isSelected = fields.category === category;

                  return (
                    <button
                      key={category}
                      type="button"
                      className="category-chip"
                      aria-pressed={isSelected}
                      onClick={() => updateField('category', category)}
                      style={{ '--chip-accent': meta.accent } as CSSProperties}
                    >
                      <Icon size={17} />
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="date-time-grid">
              <div className="field">
                <label className="field-label" htmlFor="event-date">
                  Date
                </label>
                <input
                  id="event-date"
                  className="text-input date-input"
                  type="date"
                  name="date"
                  value={fields.date}
                  min={toDateInputValue(Date.now())}
                  onChange={(event) => updateField('date', event.target.value)}
                />
              </div>

              <div className="field">
                <div className="field-label-row">
                  <span className="field-label" id="time-label">
                    Heure précise
                  </span>
                  <span className="field-hint" aria-hidden="true">
                    HH : MM : SS
                  </span>
                </div>
                <div
                  className="time-inputs"
                  role="group"
                  aria-labelledby="time-label"
                >
                  <input
                    className="text-input time-part"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={2}
                    value={fields.hours}
                    aria-label="Heures"
                    placeholder="00"
                    onChange={(event) => handleTimeChange('hours', event.target.value)}
                    onBlur={() => handleTimeBlur('hours')}
                    onFocus={handleTimeFocus}
                  />
                  <span className="time-colon" aria-hidden="true">
                    :
                  </span>
                  <input
                    className="text-input time-part"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={2}
                    value={fields.minutes}
                    aria-label="Minutes"
                    placeholder="00"
                    onChange={(event) => handleTimeChange('minutes', event.target.value)}
                    onBlur={() => handleTimeBlur('minutes')}
                    onFocus={handleTimeFocus}
                  />
                  <span className="time-colon" aria-hidden="true">
                    :
                  </span>
                  <input
                    className="text-input time-part"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={2}
                    value={fields.seconds}
                    aria-label="Secondes"
                    placeholder="00"
                    onChange={(event) => handleTimeChange('seconds', event.target.value)}
                    onBlur={() => handleTimeBlur('seconds')}
                    onFocus={handleTimeFocus}
                  />
                </div>
              </div>
            </div>

            {error && (
              <p className="form-error" role="alert">
                <AlertIcon size={17} />
                <span>{error}</span>
              </p>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="submit-btn">
              <span>{isEditing ? 'Enregistrer' : 'Ajouter à mes moments'}</span>
              <span className="submit-arrow" aria-hidden="true">
                {isEditing ? <CheckIcon size={19} /> : <ArrowRightIcon size={19} />}
              </span>
            </button>
            {isEditing && (
              <button
                type="button"
                className="cancel-edit-btn"
                onClick={onCancelEdit}
              >
                Annuler la modification
              </button>
            )}
          </div>

          <p className="form-privacy">
            <LockIcon size={13} />
            <span>Gardé sur cet appareil. Aucune inscription.</span>
          </p>
        </form>
      </div>
    </section>
  );
}
