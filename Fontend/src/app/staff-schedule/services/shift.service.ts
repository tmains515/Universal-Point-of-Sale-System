import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {BASE_URL} from '../../core-config/tokens';
import {DayTotal, IsoDate, Shift} from '../models/schedule';
import {formatDate} from '@angular/common';


@Injectable({providedIn: 'root'})
export class ShiftService {
	private readonly http = inject(HttpClient);
	private readonly baseUrl = inject(BASE_URL);

	/** Every shift worked at a store on one day. */
	getForDay(storeId: number, date: IsoDate): Observable<Shift[]> {
		return this.http.get<Shift[]>(`${this.baseUrl}/shifts`, {
			params: {storeId, date},
			withCredentials: true,
		});
	}

	/** Per-day totals for one month. `month` is 1-based, matching the API. */
	getForMonth(storeId: number, year: number, month: number): Observable<DayTotal[]> {
		return this.http.get<DayTotal[]>(`${this.baseUrl}/shifts/month`, {
			params: {storeId, year, month},
			withCredentials: true,
		});
	}

	/** Assigns hours for a day, replacing any hours already assigned to that employee. */
	assign(storeId: number, employeeId: number, startDate: Date, endDate: Date): Observable<Shift> {
		return this.http.post<Shift>(
			`${this.baseUrl}/shifts`,
			{	employeeId,
				startDate: formatDate(startDate, 'yyyy-MM-ddTHH:mm:ss', 'en-US', 'PST'),
				endDate: formatDate(endDate, 'yyyy-MM-ddTHH:mm:ss', 'en-US', 'PST')
			},
			{params: {storeId}, withCredentials: true},
		);
	}

	unassign(employeeId: number, date: IsoDate): Observable<void> {
		return this.http.delete<void>(`${this.baseUrl}/shifts`, {
			params: {employeeId, date},
			withCredentials: true,
		});
	}
}
