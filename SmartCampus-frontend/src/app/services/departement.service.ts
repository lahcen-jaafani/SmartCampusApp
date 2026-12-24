import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { GenericService } from './generic.service';
import { Departement } from '../models/departement.model';

@Injectable({ providedIn: 'root' })
export class DepartementService extends GenericService<Departement, number> {
  constructor(http: HttpClient) {
    super(http, `${environment.apiUrl}/api/departments`);
  }
}
