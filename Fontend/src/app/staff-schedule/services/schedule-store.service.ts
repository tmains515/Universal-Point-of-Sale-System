import {computed, effect, inject, Injectable, signal} from '@angular/core';
import {MatSnackBar} from '@angular/material/snack-bar';
import {EmployeeService} from './employee.service';
import {ShiftService} from './shift.service';
import {Employee} from '../models/employee';
import {DayTotal, fromIsoDate, IsoDate, Shift} from '../models/schedule';


/**
 * State shared by the staff list and the calendar, which are siblings under the
 * dashboard and so have no component relationship to pass it through. The calendar
 * owns which day is selected; the staff list assigns hours to that day.
 */
@Injectable({providedIn: 'root'})
export class ScheduleStore {
	private readonly employeeService = inject(EmployeeService);
	private readonly shiftService = inject(ShiftService);
	private readonly toast = inject(MatSnackBar);

	readonly storeId = signal<number | null>(null);
	readonly selectedDate = signal<IsoDate | null>(null);
	readonly visibleMonth = signal(thisMonth());

	readonly employees = signal<Employee[]>([]);
	readonly shifts = signal<Shift[]>([]);
	readonly monthTotals = signal<DayTotal[]>([]);

	/** The employee id currently being written, so its row can show progress. */
	readonly savingFor = signal<number | null>(null);

	/** Bumped after a write to re-run the loaders. */
	private readonly reloadToken = signal(0);

	readonly hoursByEmployee = computed(() => {
		const byId = new Map<number, number>();
		for (const shift of this.shifts()) {
			byId.set(shift.employeeId, shift.hours);
		}
		return byId;
	});

	readonly totalHours = computed(() =>
		this.shifts().reduce((total, shift) => total + shift.hours, 0),
	);

	readonly assignedCount = computed(() => this.shifts().length);

	/** The selected day as a Date, for the datepicker and for formatting. */
	readonly selectedAsDate = computed(() => {
		const iso = this.selectedDate();
		return iso ? fromIsoDate(iso) : null;
	});

	readonly selectedLabel = computed(() => {
		const date = this.selectedAsDate();
		return date
			? date.toLocaleDateString(undefined, {weekday: 'short', month: 'short', day: 'numeric'})
			: '';
	});

	/** The selected day's shifts resolved against the employee list, by surname. */
	readonly assignedStaff = computed(() => {
		const byId = new Map(this.employees().map(e => [e.id, e]));
		return this.shifts()
			.map(shift => ({shift, employee: byId.get(shift.employeeId)}))
			.filter((row): row is {shift: Shift; employee: Employee} => row.employee !== undefined)
			.sort((a, b) => a.employee.lastName.localeCompare(b.employee.lastName));
	});

	constructor() {
		effect(() => {
			const storeId = this.storeId();
			if (storeId === null) {
				this.employees.set([]);
				return;
			}

			this.employeeService.getStoreEmployees(storeId).subscribe({
				next: employees => this.employees.set(employees),
				error: () => this.notify('Could not load employees'),
			});
		});

		effect(() => {
			const storeId = this.storeId();
			const date = this.selectedDate();
			this.reloadToken();

			if (storeId === null || date === null) {
				this.shifts.set([]);
				return;
			}

			this.shiftService.getForDay(storeId, date).subscribe({
				next: shifts => this.shifts.set(shifts),
				error: () => this.notify('Could not load shifts for that day'),
			});
		});

		effect(() => {
			const storeId = this.storeId();
			const {year, month} = this.visibleMonth();
			this.reloadToken();

			if (storeId === null) {
				this.monthTotals.set([]);
				return;
			}

			this.shiftService.getForMonth(storeId, year, month).subscribe({
				next: totals => this.monthTotals.set(totals),
				error: () => this.monthTotals.set([]),
			});
		});
	}

	/** Called by both components with their `storeId` input; redundant sets are ignored. */
	setStore(storeId: number): void {
		if (this.storeId() === storeId) return;

		this.storeId.set(storeId);
		this.selectedDate.set(null);
		this.employees.set([]);
		this.shifts.set([]);
		this.monthTotals.set([]);
	}

	selectDate(date: IsoDate | null): void {
		this.selectedDate.set(date);
	}

	/** `month` is 1-based. */
	setVisibleMonth(year: number, month: number): void {
		const current = this.visibleMonth();
		if (current.year === year && current.month === month) return;

		this.visibleMonth.set({year, month});
	}

	assign(employeeId: number, hours: number): void {
		const storeId = this.storeId();
		const date = this.selectedDate();
		if (storeId === null || date === null) return;

		if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
			this.notify('Enter between 0.5 and 24 hours');
			return;
		}

		this.savingFor.set(employeeId);
		this.shiftService.assign(storeId, employeeId, date, hours).subscribe({
			next: () => {
				this.savingFor.set(null);
				this.refresh();
			},
			error: () => {
				this.savingFor.set(null);
				this.notify('Could not save that shift');
			},
		});
	}

	unassign(employeeId: number): void {
		const date = this.selectedDate();
		if (date === null) return;

		this.savingFor.set(employeeId);
		this.shiftService.unassign(employeeId, date).subscribe({
			next: () => {
				this.savingFor.set(null);
				this.refresh();
			},
			error: () => {
				this.savingFor.set(null);
				this.notify('Could not remove that shift');
			},
		});
	}

	private refresh(): void {
		this.reloadToken.update(token => token + 1);
	}

	private notify(message: string): void {
		this.toast.open(message, 'Dismiss', {duration: 4000});
	}
}

function thisMonth(): {year: number; month: number} {
	const now = new Date();
	return {year: now.getFullYear(), month: now.getMonth() + 1};
}
