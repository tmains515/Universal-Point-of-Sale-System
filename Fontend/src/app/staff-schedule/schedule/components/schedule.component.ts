import {Component, computed, effect, inject, input, viewChild} from '@angular/core';
import {
	CalendarOptions,
	EventInput,
	FullCalendarComponent,
	FullCalendarModule,
} from '@fullcalendar/angular';
import themePlugin from '@fullcalendar/angular/themes/monarch';
import dayGridPlugin from '@fullcalendar/angular/daygrid';
import interactionPlugin from '@fullcalendar/angular/interaction';
import {MatFormField, MatLabel, MatSuffix} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from '@angular/material/datepicker';
import {MatIcon} from '@angular/material/icon';
import {MatIconButton} from '@angular/material/button';
import {ScheduleStore} from '../../services/schedule-store.service';
import {toIsoDate} from '../../models/schedule';


@Component({
	selector: 'app-schedule',
	standalone: true,
	templateUrl: './schedule.component.html',
	styleUrls: ['./schedule.component.css'],
	imports: [
		FullCalendarModule,
		MatFormField,
		MatLabel,
		MatSuffix,
		MatInput,
		MatDatepicker,
		MatDatepickerInput,
		MatDatepickerToggle,
		MatIcon,
		MatIconButton,
	],
})
export class ScheduleComponent {
	storeId = input.required<number>();

	protected readonly store = inject(ScheduleStore);
	private readonly calendar = viewChild(FullCalendarComponent);

	/**
	 * Bound via `[events]` rather than through `options`, because the Angular wrapper
	 * watches that input and pushes changes into the calendar; `options` is read once.
	 */
	protected readonly calendarEvents = computed<EventInput[]>(() => {
		const events: EventInput[] = this.store.monthTotals().map(day => ({
			start: day.date,
			allDay: true,
			title: `${day.staffCount} staff · ${day.totalHours}h`,
			classNames: ['shift-chip'],
		}));

		const selected = this.store.selectedDate();
		if (selected) {
			events.push({
				start: selected,
				allDay: true,
				display: 'background',
				classNames: ['selected-day'],
			});
		}

		return events;
	});

	/**
	 * Sizing is pinned so the grid never reflows: `height: '100%'` fills the fixed
	 * `--calendar-height` set in CSS, `expandRows` stretches the weeks to fill it, and
	 * `fixedWeekCount` keeps every month six rows tall so day cells don't change size
	 * when you page between a five-week and a six-week month.
	 */
	protected readonly options: CalendarOptions = {
		plugins: [themePlugin, dayGridPlugin, interactionPlugin],
		initialView: 'dayGridMonth',
		height: '100%',
		expandRows: true,
		fixedWeekCount: true,
		dayMaxEvents: true,
		headerToolbar: {start: 'title', center: '', end: 'prev,today,next'},
		dateClick: info => this.store.selectDate(info.dateStr),
		datesSet: info => {
			const shown = info.view.currentStart;
			this.store.setVisibleMonth(shown.getFullYear(), shown.getMonth() + 1);
		},
	};

	constructor() {
		effect(() => this.store.setStore(this.storeId()));
	}

	/** Picking a date jumps the calendar to that month and selects the day. */
	protected onPickedDate(date: Date | null): void {
		if (!date) return;

		const iso = toIsoDate(date);
		this.store.selectDate(iso);
		this.calendar()?.getApi().gotoDate(iso);
	}

	protected closePanel(): void {
		this.store.selectDate(null);
	}
}
