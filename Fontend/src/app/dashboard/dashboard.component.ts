import {Component, inject, signal} from '@angular/core';
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import {AddCardComponent} from '../util/components/add-card/add-card-component';
import {DashboardService} from '../services/dashboard.service';
import {MatCard, MatCardContent, MatCardTitle} from '@angular/material/card';
import {MatDialog} from '@angular/material/dialog';
import {DialogComponent} from '../util/components/dialogs/form-dialog.component';
import {Store} from '../models/store.models';
import {MatIcon} from '@angular/material/icon';
import {MatIconButton} from '@angular/material/button';
import {MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';
import {DialogService} from '../services/dialog.service';
import {MatSnackBar} from '@angular/material/snack-bar';
import {StaffComponent} from '../staff-schedule/staff/components/staff.component';
import {ScheduleComponent} from '../staff-schedule/schedule/components/schedule.component';
@Component({
    selector: 'app-dashboard',
    standalone: true,
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.css'],
	imports: [
		MatTabGroup,
		MatTab,
		AddCardComponent,
		MatCardContent,
		MatCard,
		MatCardTitle,
		MatIcon,
		MatIconButton,
		MatMenu,
		MatMenuItem,
		MatMenuContent,
		MatMenuTrigger,
		StaffComponent,
		ScheduleComponent,
	],
})

export class DashboardComponent {
	private readonly service = inject(DashboardService);
	private readonly dialog = inject(MatDialog);
	private readonly dialogService = inject(DialogService);
	private readonly toast = inject(MatSnackBar);
	activeStore= signal<Store | null>(null);
	stores = signal<Store[]>([]);

	openDialog(): void {
		this.dialog.open(DialogComponent, {
			width: '400px',
			panelClass: 'app-dialog',
			data: { title: 'New Store' }
		})
		.afterClosed().subscribe(res => {
			if(res){
				this.service.getStores().subscribe(r => this.stores.set(r));
			}
		})

	}

	openStore(store: Store): void {
		this.activeStore.set(store);
	}
	closeStore(): void {
		this.activeStore.set(null);
	}

	deleteStore(store: Store): void {
		this.dialogService.confirm({
			title: 'Confirm Delete',
			message: `Delete ${store.storeName}? This cannot be undone.`,
			confirmText: 'Delete'
		}).subscribe(confirmed => {
			if (!confirmed) return;

			this.service.deleteStore(store.id).subscribe({
				next: () => {
					this.service.getStores().subscribe(r => this.stores.set(r));
					this.closeStore();
					this.toast.open(`Deleted ${store.storeName}`, 'Dismiss', { duration: 3000 });
				},
				error: error => {
					this.toast.open(`Could not delete ${store.storeName}: ${error.message}`, 'Dismiss');
				}
			});
		});
	}


	ngOnInit() {
		this.service.getStores().subscribe(r => this.stores.set(r));
	}
}
