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
	],
})
export class StaffComponent {
	storeId = input.required<number>();

	protected readonly store = inject(ScheduleStore);

	constructor() {
		effect(() => this.store.setStore(this.storeId()));
	}

	/** The hours input is a plain text field, so the raw string is parsed here. */
	protected assign(employeeId: number, raw: string): void {
		this.store.assign(employeeId, Number.parseFloat(raw));
	}
}
