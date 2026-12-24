import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { GenericService } from './generic.service';
import { Anounce } from '../models/Anounce.model';

@Injectable({ providedIn: 'root' })
export class AnounceService extends GenericService<Anounce, number> {
  constructor(http: HttpClient) {
    super(http, `${environment.apiUrl}/api/posts`);
  }
}
