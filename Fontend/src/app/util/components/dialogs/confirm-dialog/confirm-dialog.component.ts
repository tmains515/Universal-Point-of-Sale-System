import {Component, inject} from '@angular/core';
import {
	MAT_DIALOG_DATA,
	MatDialogActions,
	MatDialogContent,
	MatDialogRef,
	MatDialogTitle
} from '@angular/material/dialog';
import {MatButton} from '@angular/material/button';

@Component({
	selector: 'app-confirm-dialog',
	templateUrl: './confirm-dialog.component.html',
	styleUrls: ['./confirm-dialog.component.css'],
	imports: [
		MatDialogTitle,
		MatDialogContent,
		MatDialogActions,
		MatButton
	],
	standalone: true
})



export class ConfirmDialogComponent {
	data = inject(MAT_DIALOG_DATA);
	private readonly dialogRef = inject(MatDialogRef<ConfirmDialogComponent, boolean>);
	message = this.data.message ?? 'Are you sure you would like to delete this store?';

	cancel()  { this.dialogRef.close(false); }
	confirm() { this.dialogRef.close(true); }
}
