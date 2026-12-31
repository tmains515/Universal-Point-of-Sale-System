import {Component, effect, inject, input} from '@angular/core';
import {
	MatAccordion,
	MatExpansionPanel,
	MatExpansionPanelDescription,
	MatExpansionPanelHeader,
	MatExpansionPanelTitle,
} from '@angular/material/expansion';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {ScheduleStore} from '../../services/schedule-store.service';
import {MatDatepickerInput} from '@angular/material/datepicker';
import {MatTimepicker, MatTimepickerInput, MatTimepickerToggle} from '@angular/material/timepicker';
import {FormBuilder, FormControl, NonNullableFormBuilder, ReactiveFormsModule} from '@angular/forms';
import {Shift} from '../../models/schedule';
import {DialogService} from '../../../services/dialog.service';


@Component({
	selector: 'app-staff',
	standalone: true,
	templateUrl: './staff.component.html',
	styleUrls: ['./staff.component.css'],
	imports: [
		MatAccordion,
		MatExpansionPanel,
		MatExpansionPanelHeader,
		MatExpansionPanelTitle,
		MatExpansionPanelDescription,
		MatFormField,
		MatLabel,
		MatInput,
		MatButton,
		MatTimepickerInput,
		MatTimepickerToggle,
		MatTimepicker,
		ReactiveFormsModule,
	],
})
export class StaffComponent {
	storeId = input.required<number>();
	startTime = new FormControl<Date | null>(null);
	endTime = new FormControl<Date | null>(null);
	protected readonly store = inject(ScheduleStore);
	protected readonly dialogService = inject(DialogService);

	constructor() {
		effect(() => this.store.setStore(this.storeId()));
	}

	protected assign(employeeId: number, start: Date | null, end: Date | null): void {
		if(start && end){
			this.store.assign(employeeId, start, end);
		}
	}

	protected shiftFor(employeeId: number): Shift | undefined {
		return this.store.shifts().find(s => s.employeeId === employeeId);
	}

	openEmployeeAvailability(){

	}
}
