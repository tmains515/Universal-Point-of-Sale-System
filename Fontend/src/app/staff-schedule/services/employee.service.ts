import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {BASE_URL} from '../../core-config/tokens';
import {Observable} from 'rxjs';
import {Employee} from '../models/employee';
import {SelectedShift, Shift} from '../models/schedule';
import {formatDate} from '@angular/common';


@Injectable({providedIn: 'root'})
export class EmployeeService {
	private readonly http = inject(HttpClient);
	private readonly baseUrl = inject(BASE_URL);


	getStoreEmployees(storeId: number): Observable<Employee[]> {
		return this.http.get<Employee[]>(`${this.baseUrl}/employee`, {
			params: {storeId},
			withCredentials: true,
		});
	}

	getEmployeeShiftsForDay(storeId: number, startDate: Date){
		const startDateStr = formatDate(startDate, "yyyy-MM-dd'T'HH:mm:ss", 'en-US');
		return this.http.get<Shift[]>(`${this.baseUrl}/shifts`, {
			params: {storeId, startDateStr},
			withCredentials: true,
		})
	}
}
