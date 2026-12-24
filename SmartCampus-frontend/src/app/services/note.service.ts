import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { GenericService } from './generic.service';
import { Note } from '../models/Note.model';
import { Module } from '../models/Module.model';

@Injectable({ providedIn: 'root' })
export class NotesService extends GenericService<Note, number> {
  private readonly apiBase = `${environment.apiUrl}/api/notes`;
  private readonly modulesBase = `${environment.apiUrl}/api/modules`;

  constructor(http: HttpClient) {
    super(http, `${environment.apiUrl}/api/notes`);
  }

  getNotesByModule(moduleId: number): Observable<Note[]> {
    return this.http.get<Note[]>(`${this.apiBase}/module/${moduleId}`);
  }

  getNotesByProfessorAndMajorAndSemester(
    professorId: number,
    majorId: number,
    semester: string,
    sessionType: string
  ): Observable<Note[]> {
    const params = new HttpParams()
      .set('professorId', professorId.toString())
      .set('majorId', majorId.toString())
      .set('semester', semester)
      .set('sessionType', sessionType);

    return this.http.get<Note[]>(`${this.apiBase}/by-professor-major-semester`, { params });
  }

  getNotesByModuleAndSessionType(moduleId: number | null, sessionType: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiBase}/module/${moduleId}/session/${sessionType}`);
  }

  getNotesWithStudents(moduleId: number, sessionType: string): Observable<Note[]> {
    return this.http.get<Note[]>(`${this.apiBase}/module/${moduleId}/session/${sessionType}`);
  }

  updateNote(noteId: number, noteData: any): Observable<any> {
    return this.update(noteId, noteData);
  }

  saveMultipleNotes(notes: any[], professorId: number): Observable<any> {
    return this.http.post(`${this.apiBase}/batch`, notes, {
      headers: { 'X-Professeurs-Id': professorId.toString() },
    });
  }

  getModulesByMajorAndProfessor(majorId: number, professorId: number): Observable<Module[]> {
    return this.http.get<Module[]>(`${this.modulesBase}/majors/${majorId}/professors/${professorId}/modules`);
  }

  getModulesByProfessor(professorId: number): Observable<Module[]> {
    return this.http.get<Module[]>(`${this.modulesBase}/professeur/${professorId}`);
  }

  getModulesByMajorAndSemester(majorId: number, semester: string, academicYear: string): Observable<Module[]> {
    const params = new HttpParams()
      .set('semester', semester)
      .set('anneeUniversitaire', academicYear);
    return this.http.get<Module[]>(`${this.modulesBase}/${majorId}/modules`, { params });
  }
}
