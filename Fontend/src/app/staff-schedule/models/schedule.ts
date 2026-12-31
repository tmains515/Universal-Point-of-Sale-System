/**
 * Shifts are keyed by calendar day, never by instant. The API stores a `DateOnly`
 * and FullCalendar reports clicks as a `dateStr`; both use YYYY-MM-DD in local time,
 * so that string is the canonical day key throughout the schedule feature.
 */
export type IsoDate = string;

export type Shift = {
	id: number;
	employeeId: number;
	startDate: Date;
	endDate: Date;
	hours: number;
};

export type SelectedShift = {
	id: number;
	employeeId: number;
	startTime: Date;
	endTime: Date;
};


/** One day's staffing summary, used to mark up the calendar's month view. */
export type DayTotal = {
	date: IsoDate;
	totalHours: number;
	staffCount: number;
};

/**
 * Formats a Date as YYYY-MM-DD in the *local* timezone.
 * `toISOString()` would convert to UTC first and shift the day for anyone west of UTC.
 */
export function toIsoDate(date: Date): IsoDate {
	const year = date.getFullYear();
	const month = `${date.getMonth() + 1}`.padStart(2, '0');
	const day = `${date.getDate()}`.padStart(2, '0');
	return `${year}-${month}-${day}`;
}

/**
 * Parses YYYY-MM-DD into a local-midnight Date.
 * `new Date('2026-12-14')` would parse as UTC midnight, which renders as the 13th
 * in negative-offset timezones.
 */
export function fromIsoDate(iso: IsoDate): Date {
	const [year, month, day] = iso.split('-').map(Number);
	return new Date(year, month - 1, day);
}

export function combineDateAndTime(date: string, time: Date) :Date {
	const result = new Date(`${date}T00:00:00`)
	result.setHours(
		time.getHours(),
		time.getMinutes(),
		time.getSeconds()
	)
	console.log('after', date)
	return result;
}
