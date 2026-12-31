import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { SalleService } from '../../../../services/salle.service';
import { Salle } from '../../../../models/reservation.model';

@Component({
  selector: 'app-salles-disponibles',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-100 px-4 py-12">
      <!-- Header -->
      <div class="max-w-7xl mx-auto mb-12">
        <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-indigo-100 shadow-sm mb-6">
          <span class="material-icons text-indigo-500 text-lg">meeting_room</span>
          <span class="text-sm font-semibold text-indigo-700 uppercase tracking-wider">Gestion des Salles</span>
        </div>
        <h1 class="text-5xl md:text-6xl font-bold text-gray-900 tracking-tight mb-4">Salles Disponibles</h1>
        <p class="text-gray-600 text-lg max-w-2xl">
          Consultez la liste complète des salles de cours et de réunion avec leur capacité et disponibilité.
        </p>
      </div>

      <!-- Stats Bar -->
      <div class="max-w-7xl mx-auto mb-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white rounded-3xl p-6 shadow-sm border border-white/50 flex items-center justify-between">
          <div>
            <p class="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Salles Totales</p>
            <h3 class="text-3xl font-bold text-gray-900">{{ salles.length }}</h3>
          </div>
          <div class="w-16 h-16 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-600 text-2xl">
            <span class="material-icons">meeting_room</span>
          </div>
        </div>
        <div class="bg-white rounded-3xl p-6 shadow-sm border border-white/50 flex items-center justify-between">
          <div>
            <p class="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Disponibles</p>
            <h3 class="text-3xl font-bold text-gray-900">{{ salles.length - reservedCount }}</h3>
          </div>
          <div class="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600 text-2xl">
            <span class="material-icons">check_circle</span>
          </div>
        </div>
        <div class="bg-white rounded-3xl p-6 shadow-sm border border-white/50 flex items-center justify-between">
          <div>
            <p class="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">Réservées</p>
            <h3 class="text-3xl font-bold text-gray-900">{{ reservedCount }}</h3>
          </div>
          <div class="w-16 h-16 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 text-2xl">
            <span class="material-icons">event_busy</span>
          </div>
        </div>
      </div>

      <!-- Cards Grid -->
      <div class="max-w-7xl mx-auto">
        <div *ngIf="salles.length === 0" class="py-24 text-center rounded-3xl bg-white/80 backdrop-blur-sm border border-indigo-100 shadow-sm">
          <div class="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-8 shadow-lg shadow-indigo-200/50">
            <span class="material-icons text-indigo-500 text-4xl">meeting_room_off</span>
          </div>
          <h3 class="text-2xl font-bold text-gray-900 mb-3">Aucune salle disponible</h3>
          <p class="text-gray-500 max-w-sm mx-auto">Aucune salle n'est configurée pour le moment.</p>
        </div>

        <div *ngIf="salles.length > 0" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <mat-card *ngFor="let s of salles" class="salle-card cursor-pointer group relative overflow-hidden rounded-3xl border border-indigo-50 bg-white transition-all duration-300 hover:shadow-2xl hover:-translate-y-2" (click)="selectSalle(s)">
            <!-- Top Decor -->
            <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-pink-500 group-hover:from-emerald-500 group-hover:to-teal-500"></div>
            
            <div class="p-8">
              <div class="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <mat-icon class="text-indigo-500 text-xl">chevron_right</mat-icon>
              </div>
              
              <mat-icon class="salle-icon mb-6">meeting_room</mat-icon>
              
              <h4 class="text-2xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">{{ s.nom }}</h4>
              
              <div class="flex items-center gap-2 text-gray-500 text-sm mb-6">
                <mat-icon class="text-xs text-gray-400">location_on</mat-icon>
                <span>{{ s.localisation || 'Localisation non définie' }}</span>
              </div>
              
              <div class="grid grid-cols-2 gap-4 mb-6">
                <div class="bg-indigo-50 rounded-2xl p-4 flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <span class="material-icons text-sm">people</span>
                  </div>
                  <div>
                    <p class="text-xs font-semibold text-indigo-700 uppercase tracking-wider">Capacité</p>
                    <p class="text-lg font-bold text-gray-900">{{ s.capacite }} personnes</p>
                  </div>
                </div>
                <div class="bg-emerald-50 rounded-2xl p-4 flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                    <span class="material-icons text-sm">today</span>
                  </div>
                  <div>
                    <p class="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Statut</p>
                    <p class="text-lg font-bold" [class.text-emerald-600]="!isSalleReserved(s.id)" [class.text-rose-600]="isSalleReserved(s.id)">
                      {{ isSalleReserved(s.id) ? 'Réservée' : 'Disponible' }}
                    </p>
                  </div>
                </div>
              </div>
              
              <p *ngIf="s.description" class="text-gray-600 text-sm line-clamp-2 mb-6">{{ s.description }}</p>
            </div>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .salle-card { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); border: 1px solid transparent; }
    .salle-card:hover { transform: translateY(-8px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04); }
    .salle-card.reserved-card { border-color: #fecaca; background: #fef2f2; opacity: 0.92; }
    .salle-icon { font-size: 56px; height: 56px; width: 56px; color: #7c3aed; margin-bottom: 8px; }
    .cursor-pointer { cursor: pointer; }
  `]
})
export class SallesDisponiblesComponent implements OnInit {
  salles: Salle[] = [];
  myReservations: any[] = [];

  constructor(private salleService: SalleService) {}

  ngOnInit() {
    this.salleService.getAll().subscribe((s: Salle[]) => this.salles = s);
  }

  get reservedCount(): number {
    return this.salles.filter(s => this.isSalleReserved(s.id)).length;
  }

  isSalleReserved(salleId: number): boolean {
    return this.myReservations.some(r =>
      r.salle?.id === salleId && (r.status === 'EN_ATTENTE' || r.status === 'ACCEPTEE'));
  }

  selectSalle(s: Salle) {
    // Just visual feedback - user goes to formulaire-reservation to book
  }
}
