import {Component, inject} from '@angular/core';
import {
	MatDialogActions,
	MatDialogClose,
	MatDialogContent,
	MatDialogRef,
	MatDialogTitle
} from '@angular/material/dialog';
import {MatError, MatFormField, MatInput, MatLabel, MatPrefix} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {FormBuilder, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {DashboardService} from '../../../services/dashboard.service';
import {MatSnackBar} from '@angular/material/snack-bar';

@Component({
	selector: 'app-form-dialog',
	templateUrl: './form-dialog.component.html',
	imports: [
		MatDialogContent,
		MatDialogTitle,
		MatFormField,
		MatLabel,
		MatDialogActions,
		MatInput,
		MatButton,
		MatDialogClose,
		MatError,
		MatPrefix,
		MatIcon,
		FormsModule,
		ReactiveFormsModule
	],
	styleUrls: ['./form-dialog.component.css']
})

export class DialogComponent {
	private readonly dialogRef = inject(MatDialogRef);
	private fb = inject(FormBuilder);
	private toast = inject(MatSnackBar);
	private service = inject(DashboardService);

	new_store_form = this.fb.nonNullable.group({
		storeName: ['', Validators.required],
		city: ['', Validators.required],
		state: ['', Validators.required],
	})

	save(): void {
		this.service.addStore(this.new_store_form.getRawValue()).subscribe({
			next: store => {
				this.toast.open('Successfully added store', 'Dismiss', { duration: 3000, horizontalPosition: 'end', verticalPosition: 'top', panelClass: ['success-toast']})
				this.dialogRef.close(store)
			},
			error: err => this.toast.open('Failed to add store', err.message, { duration: 3000, panelClass: ['error-toast'] }),
		});
	}

}
