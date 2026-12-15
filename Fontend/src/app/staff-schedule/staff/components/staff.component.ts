import {Component, effect, inject, input, signal} from '@angular/core';
import {
	MatAccordion,
	MatExpansionPanel, MatExpansionPanelDescription,
	MatExpansionPanelHeader,
	MatExpansionPanelTitle
} from '@angular/material/expansion';
import {MatIcon} from '@angular/material/icon';
import {EmployeeService} from '../../services/employee.service';
import {MatSnackBar} from '@angular/material/snack-bar';
import {Employee} from '../../models/employee';


@Component({
	selector: 'app-staff',
	templateUrl: './staff.component.html',
	styleUrls: ['./staff.component.css'],

	imports: [
		MatAccordion,
		MatExpansionPanel,
		MatExpansionPanelHeader,
		MatExpansionPanelTitle,

	]
})


export class StaffComponent {
	storeId = input.required<number>();

	employees = signal<Employee[]>([]);
	private readonly employeeService = inject(EmployeeService);
	private readonly toast = inject(MatSnackBar);

	constructor() {
		effect(() => {
			const id = this.storeId();
			this.employees.set([]);
			this.employeeService.getStoreEmployees(id).subscribe({
				next: e => this.employees.set(e),
				error: () => this.toast.open('Could not load employees', 'Dismiss'),
			});
		});
	}
}
