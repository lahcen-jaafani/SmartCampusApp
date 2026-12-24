import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { GenericService } from './generic.service';
import { Prof } from '../models/Prof.model';
import { User } from '../models/User.model';

@Injectable({ providedIn: 'root' })
export class ProfService extends GenericService<Prof, number> {
  private readonly apiBase = `${environment.apiUrl}/api/prof`;

  constructor(http: HttpClient) {
    super(http, `${environment.apiUrl}/api/prof`);
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiBase}/${id}`);
  }

  getAllProfessors(): Observable<Prof[]> {
    return this.getAll();
  }
}
