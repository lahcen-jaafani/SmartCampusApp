import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, Observable, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { GenericService } from './generic.service';
import { Student } from '../models/Student.model';
import { StudentWithNotes } from '../models/StudentWithNotes.model';

@Injectable({ providedIn: 'root' })
export class StudentService extends GenericService<Student, number> {
  private readonly apiBase = `${environment.apiUrl}/api/student`;

  constructor(http: HttpClient) {
    super(http, `${environment.apiUrl}/api/student`);
  }

  getStudentsByModule(moduleId: number): Observable<Student[]> {
    return this.http.get<Student[]>(`${this.apiBase}/module/${moduleId}`);
  }

  getStudentsByYearAndMajor(year: string, majorId: number, niveau: string): Observable<Student[]> {
    const params = new HttpParams()
      .set('year', year)
      .set('majorId', majorId.toString())
      .set('niveau', niveau);
    return this.http.get<Student[]>(`${this.apiBase}/by-year-major-niveau`, { params });
  }

  getStudentsByMajorAndSemester(majorId: number, semester: string): Observable<Student[]> {
    const params = new HttpParams()
      .set('majorId', majorId.toString())
      .set('semester', semester);
    return this.http.get<Student[]>(`${this.apiBase}/by-major-semester`, { params }).pipe(
      catchError((error) => {
        console.error('Error fetching students:', error);
        return of([]);
      })
    );
  }

  getStudentsWithNotesByCriteria(
    majorId: number,
    semester: string,
    anneeUniversitaire: string,
    moduleId?: number,
    sessionType?: string
  ): Observable<StudentWithNotes[]> {
    let params = new HttpParams()
      .set('majorId', majorId.toString())
      .set('semester', semester)
      .set('anneeUniversitaire', anneeUniversitaire);

    if (moduleId) params = params.set('moduleId', moduleId.toString());
    if (sessionType) params = params.set('sessionType', sessionType);

    return this.http.get<StudentWithNotes[]>(`${this.apiBase}/with-notes`, { params });
  }

  getStudentsWithNotesByCriteria2(
    majorId?: number,
    semester?: string,
    anneeUniversitaire?: string,
    moduleId?: number,
    sessionType?: string,
    etudiantId?: number
  ): Observable<StudentWithNotes[]> {
    let params = new HttpParams();
    if (majorId) params = params.set('majorId', majorId.toString());
    if (semester) params = params.set('semester', semester);
    if (anneeUniversitaire) params = params.set('anneeUniversitaire', anneeUniversitaire);
    if (moduleId) params = params.set('moduleId', moduleId.toString());
    if (sessionType) params = params.set('sessionType', sessionType);
    if (etudiantId) params = params.set('etudiantId', etudiantId.toString());

    return this.http.get<StudentWithNotes[]>(`${this.apiBase}/with-note`, { params });
  }
}
