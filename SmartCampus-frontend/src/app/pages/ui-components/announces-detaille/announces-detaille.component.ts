import { environment } from '../../../../environments/environment';
// announces-detaille.component.ts

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule } from '@angular/router';
import { MatDividerModule } from '@angular/material/divider';

import { GenericCrudComponent } from '../generic-crud-component/generic-crud-component.component';
import { AnounceService } from 'src/app/components/services/anounce.service';
import { Anounce } from 'src/app/models/Anounce.model';
import { AuthService } from "../../../components/services/auth.service";

@Component({
  selector: 'app-anonce-crud',
  standalone: true,
  templateUrl: './announces-detaille.component.html',
  styleUrls: ['./announces-detaille.component.scss'],
  imports: [
    CommonModule,
    HttpClientModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    RouterModule,
    MatDividerModule
  ],
})
export class AnonceCrudComponent extends GenericCrudComponent<Anounce> implements OnInit {
  backendUrl = environment.apiUrl + '';

  constructor(
    protected override service: AnounceService,
    private route: ActivatedRoute,
    protected authService: AuthService
  ) {
    super(service);
  }

  override ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.viewItem(+id); // '+' to convert to number
    }
  }
}

// SC-105 : Fil d'actualite : liste, detail et creation/modification des publications selon les permissions
