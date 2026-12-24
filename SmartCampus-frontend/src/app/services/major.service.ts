import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { GenericService } from './generic.service';
import { Major } from '../models/major.model';
import { studentsCount } from '../models/pap.model';

@Injectable({ providedIn: 'root' })
export class MajorService extends GenericService<Major, number> {
  private readonly apiBase = `${environment.apiUrl}/api/majors`;

  constructor(http: HttpClient) {
    super(http, `${environment.apiUrl}/api/majors`);
  }

  createMajorWithPdf(
    name: string,
    contenu: string,
    file: File,
    departementId: number,
    chefId: number
  ): Observable<Major> {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('contenu', contenu);
    formData.append('departementId', departementId.toString());
    formData.append('chefId', chefId.toString());
    formData.append('file', file);
    return this.http.post<Major>(`${this.apiBase}/upload`, formData);
  }

  uploadMajorWithPdf(major: Major, file: File): Observable<string> {
    const formData = new FormData();
    formData.append('major', new Blob([JSON.stringify(major)], { type: 'application/json' }));
    formData.append('pdf', file);
    return this.http.post(`${this.apiBase}/with-pdf`, formData, { responseType: 'text' });
  }

  getMajorsWithStudentCount(year: string): Observable<studentsCount[]> {
    const params = new HttpParams().set('year', year);
    return this.http.get<studentsCount[]>(`${this.apiBase}/student-count`, { params });
  }

  getMajorsByDepartement(departementId: number): Observable<Major[]> {
    return this.http.get<Major[]>(`${this.apiBase}/by-departement/${departementId}`);
  }

  getByProfessor(professorId: number): Observable<Major[]> {
    return this.http.get<Major[]>(`${this.apiBase}/professor/${professorId}`).pipe(
      catchError((error: HttpErrorResponse) => {
        const message =
          error.status === 404
            ? 'Professor not found'
            : error.status === 500
              ? 'Server error occurred'
              : 'An unknown error occurred';
        return throwError(() => new Error(message));
      })
    );
  }

  downloadPdf(id: number, filename = 'filiere.pdf'): void {
    this.http.get(`${this.apiBase}/download/${id}`, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => console.error('Download error:', err),
    });
  }
}
