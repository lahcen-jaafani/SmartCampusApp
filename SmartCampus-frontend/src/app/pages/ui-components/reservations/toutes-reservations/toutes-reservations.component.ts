import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import Swal from 'sweetalert2';
import { ReservationService } from '../../../../services/reservation.service';
import { ReservationSalle } from '../../../../models/reservation.model';

@Component({
  selector: 'app-toutes-reservations',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-100 px-4 py-12">
      <div class="max-w-7xl mx-auto">
        <!-- Header -->
        <div class="mb-10">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center shadow-lg shadow-rose-500/40">
              <span class="material-icons text-white text-xl">assignment</span>
            </div>
            <div>
              <h1 class="text-4xl font-bold text-gray-900 tracking-tight">Toutes les Réservations</h1>
              <p class="text-gray-600 text-sm">Gestion et validation des réservations de salles (Administrateur)</p>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="grid grid-cols-3 gap-4">
              <div class="bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                <div class="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                  <span class="material-icons text-lg">event_busy</span>
                </div>
                <div>
                  <p class="text-xs font-semibold text-indigo-700 uppercase tracking-wider">En Attente</p>
                  <h3 class="text-2xl font-bold text-gray-900">{{ pendingCount }}</h3>
                </div>
              </div>
              <div class="bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                <div class="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <span class="material-icons text-lg">check_circle</span>
                </div>
                <div>
                  <p class="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Acceptées</p>
                  <h3 class="text-2xl font-bold text-gray-900">{{ acceptedCount }}</h3>
                </div>
              </div>
              <div class="bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                <div class="w-12 h-12 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600">
                  <span class="material-icons text-lg">cancel</span>
                </div>
                <div>
                  <p class="text-xs font-semibold text-rose-700 uppercase tracking-wider">Refusées</p>
                  <h3 class="text-2xl font-bold text-gray-900">{{ refusedCount }}</h3>
                </div>
              </div>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm border border-gray-100">
              <mat-icon class="text-gray-500 text-xl">admin_panel_settings</mat-icon>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="reservations.length === 0" class="py-24 text-center rounded-3xl bg-white/80 backdrop-blur-sm border border-indigo-100 shadow-sm">
          <div class="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-8 shadow-lg shadow-indigo-200/50">
            <span class="material-icons text-indigo-500 text-4xl">assignment_off</span>
          </div>
          <h3 class="text-2xl font-bold text-gray-900 mb-3">Aucune réservation enregistrée</h3>
          <p class="text-gray-500 max-w-sm mx-auto">Aucune réservation n'a encore été soumise.</p>
        </div>

        <!-- Reservations Table -->
        <div *ngIf="reservations.length > 0" class="rounded-3xl bg-white/80 backdrop-blur border border-indigo-50 shadow-sm overflow-hidden">
          <table mat-table [dataSource]="reservations" class="w-full mat-elevation-z0 border-separate border-spacing-0">
            <ng-container matColumnDef="salle">
              <th mat-header-cell *matHeaderCellDef class="font-semibold text-gray-700 p-6 text-left border-b border-gray-100">Salle</th>
              <td mat-cell *matCellDef="let r" class="p-6 border-b border-gray-50 font-medium text-gray-900">{{ r.salle?.nom || 'N/A' }}</td>
            </ng-container>

            <ng-container matColumnDef="utilisateur">
              <th mat-header-cell *matHeaderCellDef class="font-semibold text-gray-700 p-6 text-left border-b border-gray-100">Utilisateur</th>
              <td mat-cell *matCellDef="let r" class="p-6 border-b border-gray-50 text-gray-600">{{ r.utilisateur?.firstName }} {{ r.utilisateur?.lastName }}</td>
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
              <td mat-cell *matCellDef="let r" class="p-6 border-b border-gray-50 text-sm text-gray-400">{{ r.motif || '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef class="font-semibold text-gray-700 p-6 text-left border-b border-gray-100">Statut</th>
              <td mat-cell *matCellDef="let r" class="p-6 border-b border-gray-50">
                <span class="badge" [class]="'badge-' + (r.status || 'EN_ATTENTE').toLowerCase()">{{ r.status }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="font-semibold text-gray-700 p-6 text-left border-b border-gray-100">Action Admin</th>
              <td mat-cell *matCellDef="let r" class="p-6 border-b border-gray-50">
                <button *ngIf="r.status === 'EN_ATTENTE'" mat-button color="primary" (click)="setStatus(r.id!, 'ACCEPTEE')" class="mr-3 flex items-center gap-2 text-emerald-600 hover:bg-emerald-50 rounded-lg px-4 py-2 transition-colors text-sm font-medium">
                  <mat-icon class="text-sm">check</mat-icon> Accepter
                </button>
                <button *ngIf="r.status === 'EN_ATTENTE'" mat-button color="warn" (click)="setStatus(r.id!, 'REFUSEE')"
                        class="flex items-center gap-2 text-rose-600 hover:bg-rose-50 rounded-lg px-4 py-2 transition-colors text-sm font-medium">
                  <mat-icon class="text-sm">close</mat-icon> Refuser
                </button>
                <span *ngIf="r.status !== 'EN_ATTENTE'" class="text-xs font-medium" [class]="r.status === 'ACCEPTEE' ? 'text-emerald-600' : 'text-rose-600'">
                  {{ r.status === 'ACCEPTEE' ? 'Accepté' : 'Refusé' }}
                </span>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns" class="sticky top-0 bg-white/90 backdrop-blur z-10 border-b border-gray-100"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="transition-all duration-200 hover:bg-indigo-50/50"></tr>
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
export class ToutesReservationsComponent implements OnInit {
  reservations: ReservationSalle[] = [];
  displayedColumns: string[] = ['salle', 'utilisateur', 'date', 'creneau', 'motif', 'status', 'actions'];

  constructor(private resService: ReservationService) {}

  ngOnInit() {
    this.resService.getAll().subscribe((r: ReservationSalle[]) => this.reservations = r);
  }

  get pendingCount(): number {
    return this.reservations.filter(r => r.status === 'EN_ATTENTE').length;
  }

  get acceptedCount(): number {
    return this.reservations.filter(r => r.status === 'ACCEPTEE').length;
  }

  get refusedCount(): number {
    return this.reservations.filter(r => r.status === 'REFUSEE').length;
  }

  setStatus(id: number, status: string) {
    const title = status === 'ACCEPTEE' ? 'Accepter la réservation' : 'Refuser la réservation';
    Swal.fire({
      title,
      text: 'Voulez-vous vraiment modifier le statut de cette réservation ?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Oui',
      cancelButtonText: 'Annuler',
      confirmButtonColor: status === 'ACCEPTEE' ? '#10b981' : '#ef4444'
    }).then((result) => {
      if (result.isConfirmed) {
        this.resService.updateStatus(id, status).subscribe({
          next: () => {
            Swal.fire({
              title: 'Succès',
              text: `Réservation ${status === 'ACCEPTEE' ? 'acceptée' : 'refusée'}`,
              icon: 'success',
              confirmButtonColor: '#10b981'
            });
            this.resService.getAll().subscribe((r: ReservationSalle[]) => this.reservations = r);
          },
          error: () => Swal.fire({
            title: 'Erreur',
            text: 'Échec lors de la modification du statut',
            icon: 'error',
            confirmButtonColor: '#ef4444'
          })
        });
      }
    });
  }
}
