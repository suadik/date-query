import { QueryError } from './error';
import type { Days } from './paymentTerms';
import type { ScheduledDate } from './schedule';

export interface CalendarOptions {
    /** The title of each event. "{n}" becomes its number, counting from 1, and "{count}" how many there are. */
    title: string;
    /** Remind this long before each date, at 9 in the morning: "1 day", or "0 days" for the day itself. */
    reminder?: Days;
    /**
     * Your own name for the schedule, such as "order-1042". Calendars use it to tell events apart, so give each
     * schedule its own when several go in one calendar. Without it, it comes from the title.
     */
    id?: string;
}

const REMINDER_HOUR = 9;

/** The number of bytes a character takes in UTF-8. */
function byteLength(character: string): number {
    const code = character.codePointAt(0)!;
    return code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
}

/** Split a line at 75 bytes, as the format asks. The lines after the first start with a space. */
function fold(line: string): string {
    let folded = '';
    let length = 0;
    for (const character of line) {
        const bytes = byteLength(character);
        if (length + bytes > 75) {
            folded += '\r\n ';
            length = 1;
        }
        folded += character;
        length += bytes;
    }
    return folded;
}

/** Escape text, so that a comma or a new line in it can't end the value. */
function escapeText(text: string): string {
    return text.replace(/[\\;,]/g, '\\$&').replace(/\r\n|\r|\n/g, '\\n');
}

/** A short code for a text (FNV-1a). The Rust crate gives the same one. */
function hash(text: string): string {
    let code = 0x811c9dc5;
    for (const character of text) {
        code = Math.imul(code ^ character.codePointAt(0)!, 0x01000193);
    }
    return (code >>> 0).toString(16).padStart(8, '0');
}

/** When to remind, counted from the midnight that the event starts. */
function parseReminder(reminder: Days): string {
    const [, daysText] = /^(\d{1,4}) days?$/.exec(reminder) ?? [];
    if (!daysText) {
        throw new QueryError('reminder should be a number of days such as "1 day"');
    }
    const days = Number(daysText);
    if (days === 0) {
        return `PT${REMINDER_HOUR}H`;
    }
    const wholeDays = days > 1 ? `${days - 1}D` : '';
    return `-P${wholeDays}T${24 - REMINDER_HOUR}H`;
}

/** Write a date as "31 Jan 2027". */
function describeDate(date: string): string {
    return new Date(`${date}T00:00:00Z`).toUTCString().slice(5, 16).replace(/^0/, '');
}

/** Write dates as the text of an iCalendar (.ics) file, with an all-day event for each. */
export function formatCalendar(dates: readonly ScheduledDate[], { title, reminder, id }: CalendarOptions): string {
    if (typeof title !== 'string' || !title.trim()) {
        throw new QueryError('title should be the text to show on each event');
    }
    if (id !== undefined && (typeof id !== 'string' || !id.trim())) {
        throw new QueryError('id should be text such as "order-1042"');
    }
    const trigger = reminder === undefined ? undefined : parseReminder(reminder);
    const schedule = id === undefined ? hash(title) : escapeText(id);
    const now = new Date();
    const created = `${now.toISOString().slice(0, 19)}Z`.replace(/[-:]/g, '');

    const events = dates.map(({ due, date, moved }, index) => {
        const number = String(index + 1);
        const summary = escapeText(title.replace(/\{n\}/g, number).replace(/\{count\}/g, String(dates.length)));
        const direction = date > due ? 'next' : 'previous';
        return [
            'BEGIN:VEVENT',
            `UID:${due}-${number}-${schedule}@dates-query`,
            `DTSTAMP:${created}`,
            `DTSTART;VALUE=DATE:${date.replace(/-/g, '')}`,
            `SUMMARY:${summary}`,
            ...moved ? [`DESCRIPTION:${escapeText(`Due ${describeDate(due)}, moved to the ${direction} working day`)}`] : [],
            // A payment doesn't make the whole day busy.
            'TRANSP:TRANSPARENT',
            ...trigger ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${summary}`, `TRIGGER:${trigger}`, 'END:VALARM'] : [],
            'END:VEVENT',
        ];
    });

    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//dates-query//dates-query//EN', ...events.flat(), 'END:VCALENDAR'];
    return lines.map(line => `${fold(line)}\r\n`).join('');
}
