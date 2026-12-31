import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import Swal from 'sweetalert2';
import { ReservationService } from '../../../../services/reservation.service';
import { ReservationSalle } from '../../../../models/reservation.model';
import { AuthService } from '../../../../services/auth.service';

@Component({
  selector: 'app-mes-reservations',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-100 px-4 py-12">
      <div class="max-w-6xl mx-auto">
        <!-- Header -->
        <div class="mb-12">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/40">
              <span class="material-icons text-white text-xl">today</span>
            </div>
            <div>
              <h1 class="text-4xl font-bold text-gray-900 tracking-tight">Mes Réservations</h1>
              <p class="text-gray-600 text-sm">Gérez vos réservations de salles personnelles</p>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
              <div class="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                <span class="material-icons text-lg">check_circle</span>
              </div>
              <div>
                <p class="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Réservations Actives</p>
                <h3 class="text-2xl font-bold text-gray-900">{{ activeCount }}</h3>
              </div>
            </div>
            <button mat-raised-button color="primary" routerLink="/ui-components/formulaire-reservation"
                    class="bg-gradient-to-r from-indigo-500 to-pink-500 text-white font-bold rounded-xl px-6 py-3 hover:shadow-2xl hover:shadow-indigo-500/40 transition-all duration-300 flex items-center gap-2">
              <span class="flex items-center gap-2">
                <mat-icon>add</mat-icon> Nouvelle Réservation
              </span>
            </button>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="myReservations.length === 0" class="py-24 text-center rounded-3xl bg-white/80 backdrop-blur-sm border border-indigo-100 shadow-sm">
          <div class="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-8 shadow-lg shadow-indigo-200/50">
            <span class="material-icons text-indigo-500 text-4xl">assignment_off</span>
          </div>
          <h3 class="text-2xl font-bold text-gray-900 mb-3">Aucune réservation pour le moment</h3>
          <p class="text-gray-500 max-w-sm mx-auto">Commencez par réserver votre première salle.</p>
          <button mat-raised-button color="primary" routerLink="/ui-components/formulaire-reservation"
                  class="mt-6 bg-gradient-to-r from-indigo-500 to-pink-500 text-white font-bold rounded-xl px-8 py-3 hover:shadow-2xl transition-all">
            Créer ma première réservation
          </button>
        </div>

        <!-- Reservations Table -->
        <div *ngIf="myReservations.length > 0" class="rounded-3xl bg-white/80 backdrop-blur border border-indigo-50 shadow-sm overflow-hidden">
          <table mat-table [dataSource]="myReservations" class="w-full mat-elevation-z0 border-separate border-spacing-0">
            <ng-container matColumnDef="salle">
              <th mat-header-cell *matHeaderCellDef class="font-semibold text-gray-700 p-6 text-left border-b border-gray-100">Salle</th>
              <td mat-cell *matCellDef="let r" class="p-6 border-b border-gray-50 font-medium text-gray-900">{{ r.salle?.nom || 'N/A' }}</td>
            </ng-container>

            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef class="font-semibold text-gray-700 p-6 text-left border-b border-gray-100">Date</th>
              <td mat-cell *matCellDef="let r" class="p-6 border-b border-gray-50 text-gray-600">{{ r.dateReservation }}</td>
            </ng-container>

            <ng-container matColumnDef="creneau">
              <th mat-header-cell *matHeaderCellDef class="font-semibold text-gray-700 p-6 text-left border-b border-gray-100">Créneau</th>
              <td mat-cell *matCellDef="let r" class="p-6 border-b border-gray-50 text-gray-600 font-mono">{{ r.heureDebut }} − {{ r.heureFin }}</td>
            </ng-container>

            <ng-container matColumnDef="motif">
              <th mat-header-cell *matHeaderCellDef class="font-semibold text-gray-700 p-6 text-left border-b border-gray-100">Motif</th>
              <td mat-cell *matCellDef="let r" class="p-6 border-b border-gray-50 text-sm text-gray-500">{{ r.motif || '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef class="font-semibold text-gray-700 p-6 text-left border-b border-gray-100">Statut</th>
              <td mat-cell *matCellDef="let r" class="p-6 border-b border-gray-50">
                <span class="badge" [class]="'badge-' + (r.status || 'EN_ATTENTE').toLowerCase()">{{ r.status }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="font-semibold text-gray-700 p-6 text-left border-b border-gray-100">Action</th>
              <td mat-cell *matCellDef="let r" class="p-6 border-b border-gray-50">
                <button *ngIf="r.status === 'EN_ATTENTE'" mat-button color="warn" (click)="cancelReservation(r.id!)"
                        class="flex items-center gap-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700 rounded-lg px-4 py-2 transition-colors text-sm font-medium">
                  <mat-icon class="text-sm">delete</mat-icon> Annuler
                </button>
                <span *ngIf="r.status !== 'EN_ATTENTE'" class="text-xs font-medium" [class]="r.status === 'ACCEPTEE' ? 'text-emerald-600' : 'text-rose-600'">
                  {{ r.status === 'ACCEPTEE' ? 'Accepté' : 'Refusé' }}
                </span>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns" class="sticky top-0 bg-white/90 backdrop-blur z-10"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="transition-all duration-200 hover:bg-indigo-50/50 cursor-default"></tr>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .badge { display: inline-block; padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
    .badge-en_attente { background: #fef3c7; color: #92400e; }
    .badge-acceptee { background: #d1fae5; color: #065f46; }
    .badge-refusee { background: #fee2e2; color: #991b1b; }
    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  `]
})
export class MesReservationsComponent implements OnInit {
  myReservations: ReservationSalle[] = [];
  displayedColumns: string[] = ['salle', 'date', 'creneau', 'motif', 'status', 'actions'];

  constructor(private resService: ReservationService,
              public authService: AuthService) {}

  ngOnInit() {
    this.loadMyReservations();
  }

  get activeCount(): number {
    return this.myReservations.filter(r => r.status === 'ACCEPTEE').length;
  }

  loadMyReservations() {
    const userId = this.authService.getCurrentUser()?.id;
    if (userId != null) {
      this.resService.getByUser(userId).subscribe((r: ReservationSalle[]) => this.myReservations = r);
    } else {
      this.myReservations = [];
    }
  }

  cancelReservation(id: number) {
    Swal.fire({
      title: 'Annuler la réservation',
      text: 'Voulez-vous vraiment annuler cette réservation ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui, annuler',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#ef4444'
    }).then((result) => {
      if (result.isConfirmed) {
        this.resService.delete(id).subscribe({
          next: () => {
            Swal.fire({
              title: 'Succès',
              text: 'Réservation annulée',
              icon: 'success',
              confirmButtonColor: '#10b981'
            });
            this.loadMyReservations();
          },
          error: () => Swal.fire({
            title: 'Erreur',
            text: 'Échec lors de l\'annulation',
            icon: 'error',
            confirmButtonColor: '#ef4444'
          })
        });
      }
    });
  }
}
