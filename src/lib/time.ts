export interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
}

const clockFormatter = new Intl.DateTimeFormat('fr-FR', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const monthFormatter = new Intl.DateTimeFormat('fr-FR', { month: 'long' });

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** Découpe une durée en jours, heures, minutes et secondes entières. */
export function getTimeParts(remainingMs: number): TimeParts {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, totalSeconds };
}

/** Version lisible par un lecteur d'écran, par exemple « 3 jours, 4 heures… ». */
export function formatCountdownLabel(parts: TimeParts): string {
  const days = `${parts.days} ${parts.days > 1 ? 'jours' : 'jour'}`;
  const hours = `${parts.hours} ${parts.hours > 1 ? 'heures' : 'heure'}`;
  const minutes = `${parts.minutes} ${parts.minutes > 1 ? 'minutes' : 'minute'}`;
  const seconds = `${parts.seconds} ${parts.seconds > 1 ? 'secondes' : 'seconde'}`;

  return `${days}, ${hours}, ${minutes} et ${seconds}`;
}

/** Format court affiché dans la barre « Prochain moment ». */
export function formatCompact(parts: TimeParts): string {
  return `${pad2(parts.days)}j ${pad2(parts.hours)}h ${pad2(parts.minutes)}m ${pad2(parts.seconds)}s`;
}

/** Heure locale au format 24 h, par exemple « 23:59:08 ». */
export function formatClock(timestamp: number): string {
  return clockFormatter.format(timestamp);
}

export function formatMomentDate(timestamp: number): string {
  const date = new Date(timestamp);
  const day = date.getDate();
  const month = monthFormatter.format(date);

  return `${day === 1 ? '1er' : day} ${month} ${date.getFullYear()}`;
}

/** Date au format attendu par un champ <input type="date">. */
export function toDateInputValue(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function toTimeInputValues(timestamp: number): {
  hours: string;
  minutes: string;
  seconds: string;
} {
  const date = new Date(timestamp);
  return {
    hours: pad2(date.getHours()),
    minutes: pad2(date.getMinutes()),
    seconds: pad2(date.getSeconds()),
  };
}

/**
 * Construit un horodatage dans le fuseau local à partir de champs saisis.
 * Renvoie null si la date ou l'heure n'est pas valide.
 */
export function buildLocalTimestamp(
  dateValue: string,
  hoursValue: string,
  minutesValue: string,
  secondsValue: string,
): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue);
  if (!match) return null;
  if (hoursValue.trim() === '' || minutesValue.trim() === '' || secondsValue.trim() === '') {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hours = Number(hoursValue);
  const minutes = Number(minutesValue);
  const seconds = Number(secondsValue);

  if (![hours, minutes, seconds].every(Number.isInteger)) return null;
  if (hours < 0 || hours > 23) return null;
  if (minutes < 0 || minutes > 59) return null;
  if (seconds < 0 || seconds > 59) return null;

  const date = new Date(year, month - 1, day, hours, minutes, seconds, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date.getTime();
}
