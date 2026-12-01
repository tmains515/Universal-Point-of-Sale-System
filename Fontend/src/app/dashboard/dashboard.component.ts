import {Component, inject, signal} from '@angular/core';
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import {AddCardComponent} from '../util/components/add-card/add-card-component';
import {DashboardService} from '../services/dashboard.service';
import {MatCard, MatCardContent, MatCardTitle} from '@angular/material/card';
import {MatDialog} from '@angular/material/dialog';
import {FormBuilder} from '@angular/forms';
import {DialogComponent} from '../util/components/dialogs/form-dialog.component';
import {Store} from '../models/store.models';
import {Router, RouterLink} from '@angular/router';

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
		RouterLink,
	],
})

export class DashboardComponent {
	private readonly service = inject(DashboardService);
	private readonly dialog = inject(MatDialog);
	private fb = inject(FormBuilder);

	stores = signal<Store[]>([]);

	openDialog(): void {
		this.dialog.open(DialogComponent, {
			width: '400px',
			data: { title: 'New Store' }
		})
			.afterClosed().subscribe(result => {
				if (result) {
					this.service.getStores().subscribe((stores) => {this.stores.set(stores)});
				}
		})
	}



	ngOnInit() {
		this.service.getStores().subscribe(r => this.stores.set(r));
	}
}
