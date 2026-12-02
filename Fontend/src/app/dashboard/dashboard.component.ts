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
	],
})

export class DashboardComponent {
	private readonly service = inject(DashboardService);
	private readonly dialog = inject(MatDialog);
	activeStore= signal<Store | null>(null);
	stores = signal<Store[]>([]);

	openDialog(): void {
		this.dialog.open(DialogComponent, {
			width: '400px',
			panelClass: 'app-dialog',
			data: { title: 'New Store' }
		})
			.afterClosed().subscribe(result => {
				if (result) {
					this.service.getStores().subscribe((stores) => {this.stores.set(stores)});
				}
		})
	}

	openStore(store: Store): void {
		this.activeStore.set(store);
	}
	closeStore(): void {
		this.activeStore.set(null);
	}



	ngOnInit() {
		this.service.getStores().subscribe(r => this.stores.set(r));
	}
}
