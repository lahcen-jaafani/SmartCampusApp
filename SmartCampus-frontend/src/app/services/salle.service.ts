import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { Salle } from '../models/reservation.model';

@Injectable({ providedIn: 'root' })
export class SalleService {
  private apiUrl = environment.apiUrl + '/api/salles';
  constructor(private http: HttpClient) {}
  getAll(): Observable<Salle[]> { return this.http.get<Salle[]>(this.apiUrl); }
  create(salle: Salle): Observable<Salle> { return this.http.post<Salle>(this.apiUrl, salle); }
  delete(id: number): Observable<void> { return this.http.delete<void>(this.apiUrl + '/' + id); }
}
