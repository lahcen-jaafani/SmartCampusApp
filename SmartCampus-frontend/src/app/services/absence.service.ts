import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { GenericService } from './generic.service';
import { Absence } from '../models/Absence.model';

@Injectable({ providedIn: 'root' })
export class AbsenceService extends GenericService<Absence, number> {
  private readonly apiBase = `${environment.apiUrl}/api/absences`;

  constructor(http: HttpClient) {
    super(http, `${environment.apiUrl}/api/absences`);
  }

  saveMultiple(absences: any[]): Observable<void> {
    return this.http.post<void>(`${this.apiBase}/save-multiple`, absences);
  }

  getAbsencesByEtudiantId(etudiantId: number | null): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiBase}/etudiant/${etudiantId}`);
  }

  getAbsencesByProfessor(profId: number): Observable<Absence[]> {
    return this.http.get<Absence[]>(`${this.apiBase}/by-professor/${profId}`);
  }

  updateAbsence(absence: any): Observable<any> {
    return this.update(absence.id, absence);
  }

  deleteAbsence(id: number): Observable<void> {
    return this.delete(id);
  }
}
