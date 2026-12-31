import {computed, effect, inject, Injectable, signal} from '@angular/core';
import {MatSnackBar} from '@angular/material/snack-bar';
import {EmployeeService} from './employee.service';
import {ShiftService} from './shift.service';
import {Employee} from '../models/employee';
import {combineDateAndTime, DayTotal, fromIsoDate, IsoDate, Shift} from '../models/schedule';
import {map, switchMap, tap} from 'rxjs';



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

	readonly savingFor = signal<number | null>(null);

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
				next: employees => {
					this.employees.set(employees)
					this.loadShifts(storeId, this.selectedAsDate())
				},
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

	loadShifts(storeId: number, date: Date | null): void {
		if(date === null) return;
		this.employeeService.getEmployeeShiftsForDay(storeId, date).subscribe({
			next: shifts => {
				const byEmployee = new Map(shifts.map(s => [s.employeeId, s]));
				this.employees.update(employees =>
					employees.map(e => ({...e, shift: byEmployee.get(e.id)})),
				);
			},
			error: () => this.notify('Could not load shifts'),
		});
	}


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

	setVisibleMonth(year: number, month: number): void {
		const current = this.visibleMonth();
		if (current.year === year && current.month === month) return;

		this.visibleMonth.set({year, month});
	}

	assign(employeeId: number, start: Date, end: Date): void {
		const storeId = this.storeId();
		const date = this.selectedDate();
		if (storeId === null || date === null) return;

		this.savingFor.set(employeeId);
		this.shiftService.assign(storeId, employeeId, combineDateAndTime(date, start), combineDateAndTime(date, end)).subscribe({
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
