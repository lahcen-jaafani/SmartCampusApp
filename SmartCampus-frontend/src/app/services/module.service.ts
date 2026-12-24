import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { GenericService } from './generic.service';
import { Module } from '../models/Module.model';
import { User } from '../models/User.model';

@Injectable({ providedIn: 'root' })
export class ModuleService extends GenericService<Module, number> {
  private readonly apiBase = `${environment.apiUrl}/api/modules`;

  constructor(http: HttpClient) {
    super(http, `${environment.apiUrl}/api/modules`);
  }

  getModuleById(id: number): Observable<Module> {
    return this.getById(id);
  }

  getModulesByProfessorId(professorId: number): Observable<Module[]> {
    return this.http.get<Module[]>(`${this.apiBase}/professors/${professorId}/modules`);
  }

  getModulesByMajorId(majorId: number): Observable<Module[]> {
    return this.http.get<Module[]>(`${this.apiBase}/majors/${majorId}/modules`);
  }

  getAllProfessors(): Observable<User[]> {
    return this.http.get<User[]>(`${environment.apiUrl}/api/prof`);
  }

  getAllModulesByProfessors(): Observable<Module[]> {
    return this.http.get<Module[]>(`${this.apiBase}/professors/modules`);
  }

  getModulesByMajorAndProfessor(majorId: number, professorId: number): Observable<Module[]> {
    return this.http.get<Module[]>(`${this.apiBase}/majors/${majorId}/professors/${professorId}/modules`);
  }

  getModulesByProfessor(profId: number): Observable<Module[]> {
    return this.http.get<Module[]>(`${this.apiBase}/professeur/${profId}`);
  }

  getModulesByMajor(majorId: number): Observable<Module[]> {
    return this.http.get<Module[]>(`${this.apiBase}/majors/${majorId}/modules`);
  }

  getModulesByMajorProfessorSemesterAndYear(
    majorId: number,
    professorId: number,
    semester: string,
    academicYear: string
  ): Observable<Module[]> {
    const params = new HttpParams()
      .set('semester', semester)
      .set('anneeUniversitaire', academicYear);
    return this.http.get<Module[]>(`${this.apiBase}/majors/${majorId}/professors/${professorId}/modules`, { params });
  }

  addModule(moduleData: Module): Observable<Module> {
    return this.create(moduleData);
  }

  getModulesByMajorAndSemester(
    majorId: number,
    semester: string,
    anneeUniversitaire: string
  ): Observable<Module[]> {
    const params = new HttpParams()
      .set('semester', semester)
      .set('anneeUniversitaire', anneeUniversitaire);
    return this.http.get<Module[]>(`${this.apiBase}/${majorId}/modules`, { params });
  }
}
