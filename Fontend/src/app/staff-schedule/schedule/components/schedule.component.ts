import { Component, signal } from '@angular/core';
import { FullCalendarModule, CalendarOptions } from '@fullcalendar/angular';
import themePlugin from '@fullcalendar/angular/themes/monarch';
import dayGridPlugin from '@fullcalendar/angular/daygrid';
import interactionPlugin from '@fullcalendar/angular/interaction'; // needed for dateClick

@Component({
	selector: 'app-schedule',
	standalone: true,
	imports: [FullCalendarModule],
	templateUrl: './schedule.component.html',
	styleUrls: ['./schedule.component.css'],
})
export class ScheduleComponent {
	selectedDate = signal<string | null>(null);

	// sample data, keyed by YYYY-MM-DD
	schedule: Record<string, string[] | null> = {
		'2026-12-14': ['9:00 Standup', '14:00 Design review'],
	};

	options: CalendarOptions = {
		plugins: [themePlugin, dayGridPlugin, interactionPlugin],
		initialView: 'dayGridMonth',
		dateClick: (info) => this.selectedDate.set(info.dateStr),
	};
}
