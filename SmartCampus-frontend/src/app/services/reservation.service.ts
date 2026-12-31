import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { ReservationSalle } from '../models/reservation.model';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private apiUrl = environment.apiUrl + '/api/reservations';
  constructor(private http: HttpClient) {}
  getAll(): Observable<ReservationSalle[]> { return this.http.get<ReservationSalle[]>(this.apiUrl); }
  getByStatus(status: string): Observable<ReservationSalle[]> { return this.http.get<ReservationSalle[]>(this.apiUrl + '/status/' + status); }
  getByUser(userId: number): Observable<ReservationSalle[]> { return this.http.get<ReservationSalle[]>(this.apiUrl + '/user/' + userId); }
  create(res: ReservationSalle): Observable<ReservationSalle> { return this.http.post<ReservationSalle>(this.apiUrl, res); }
  updateStatus(id: number, status: string): Observable<ReservationSalle> { return this.http.put<ReservationSalle>(this.apiUrl + '/' + id + '/status?status=' + status, {}); }
  delete(id: number): Observable<void> { return this.http.delete<void>(this.apiUrl + '/' + id); }
}
