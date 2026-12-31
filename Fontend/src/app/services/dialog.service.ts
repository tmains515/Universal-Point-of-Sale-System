import {inject, Injectable} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {ConfirmDialogComponent} from '../util/components/dialogs/confirm-dialog/confirm-dialog.component';
import {map, Observable} from 'rxjs';


@Injectable({ providedIn: 'root' })
export class DialogService {
	private readonly dialog = inject(MatDialog);

	confirm(data: { title: string; message?: string; confirmText?: string; cancelText?: string }): Observable<boolean> {
		return this.dialog
			.open<ConfirmDialogComponent, typeof data, boolean>(ConfirmDialogComponent, {
				width: '400px',
				panelClass: 'app-dialog',
				data,
			})
			.afterClosed()
			.pipe(map(result => result === true));
	}



}
