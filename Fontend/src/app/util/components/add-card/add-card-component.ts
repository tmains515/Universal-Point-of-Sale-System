import {Component, input} from '@angular/core';
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {Card} from 'primeng/card';
import {RouterLink} from '@angular/router';

@Component({
	selector: 'add-card-component',
	templateUrl: './add-card-component.html',
	styleUrls: ['./add-card-component.css'],
	imports: [
		MatCard,
		MatCardHeader,
		MatCardTitle,
		MatCardContent,
		MatIconButton,
		MatIcon,
	],
	standalone: true
})

export class AddCardComponent {

}
