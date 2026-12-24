import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { GenericService } from './generic.service';
import { User } from '../models/User.model';

@Injectable({ providedIn: 'root' })
export class UserService extends GenericService<User, number> {
  private readonly apiBase = `${environment.apiUrl}/api`;

  constructor(http: HttpClient) {
    super(http, `${environment.apiUrl}/api/student`);
  }

  getUserStatistics(): Observable<any> {
    return this.http.get(`${this.apiBase}/statistics/users`);
  }

  getAllProfessors(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiBase}/prof`);
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiBase}/student/${id}`);
  }

  getAllStudents(): Observable<User[]> {
    return this.getAll();
  }

  getStudentsByYearAndMajor(year: string, majorId: number, niveau: string): Observable<User[]> {
    const params = new HttpParams()
      .set('year', year)
      .set('majorId', majorId.toString())
      .set('niveau', niveau);
    return this.http.get<User[]>(`${this.apiBase}/student/by-year-major-niveau`, { params });
  }
}
