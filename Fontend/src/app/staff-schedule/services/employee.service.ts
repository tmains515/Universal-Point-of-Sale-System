import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {BASE_URL} from '../../core-config/tokens';
import {Observable} from 'rxjs';
import {Employee} from '../models/employee';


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
}
