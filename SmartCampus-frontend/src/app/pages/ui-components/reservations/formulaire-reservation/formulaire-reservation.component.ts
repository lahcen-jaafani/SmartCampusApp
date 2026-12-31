import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import Swal from 'sweetalert2';
import { SalleService } from '../../../../services/salle.service';
import { ReservationService } from '../../../../services/reservation.service';
import { Salle } from '../../../../models/reservation.model';
import { AuthService } from '../../../../services/auth.service';

@Component({
  selector: 'app-formulaire-reservation',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatDatepickerModule, MatNativeDateModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-600 px-4 py-12">
      <div class="max-w-2xl mx-auto">
        <!-- Glass Card -->
        <mat-card class="rounded-3xl bg-white/90 backdrop-blur-md border border-white/60 shadow-2xl p-8 md:p-12 relative overflow-hidden">
          <!-- Decorative Blobs -->
          <div class="absolute top-[-10%] right-[-10%] w-40 h-40 rounded-full bg-indigo-100/60 blur-3xl"></div>
          <div class="absolute bottom-[-10%] left-[-10%] w-48 h-48 rounded-full bg-pink-100/60 blur-3xl"></div>

          <div class="relative z-10">
            <div class="flex items-center gap-3 mb-8">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/40">
                <span class="material-icons text-white text-xl">calendar_today</span>
              </div>
              <div>
                <h1 class="text-3xl font-bold text-gray-900 tracking-tight">Nouvelle Réservation</h1>
                <p class="text-gray-500 text-sm">Réservez une salle pour un créneau horaire</p>
              </div>
            </div>

            <form class="space-y-6" (ngSubmit)="submit()">
              <mat-form-field appearance="outline" class="w-full">
                <mat-label>🏢 Salle</mat-label>
                <mat-select [(ngModel)]="newRes.salleId" name="salleId" required>
                  <mat-option *ngFor="let s of salles" [value]="s.id">{{ s.nom }} (cap. {{ s.capacite }})</mat-option>
                </mat-select>
                <mat-error *ngIf="!newRes.salleId">Salle requise</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="w-full">
                <mat-label>📅 Date</mat-label>
                <input matInput [matDatepicker]="picker" [(ngModel)]="newRes.dateReservation" name="date" required>
                <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                <mat-datepicker #picker></mat-datepicker>
              </mat-form-field>

              <div class="grid grid-cols-2 gap-6">
                <mat-form-field appearance="outline" class="w-full">
                  <mat-label>🕘 Heure début</mat-label>
                  <input matInput type="time" [(ngModel)]="newRes.heureDebut" name="debut" required>
                </mat-form-field>
                <mat-form-field appearance="outline" class="w-full">
                  <mat-label>🕙 Heure fin</mat-label>
                  <input matInput type="time" [(ngModel)]="newRes.heureFin" name="fin" required>
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline" class="w-full">
                <mat-label>📝 Motif</mat-label>
                <textarea matInput [(ngModel)]="newRes.motif" name="motif" rows="3"></textarea>
              </mat-form-field>

              <button mat-raised-button color="primary" type="submit"
                      [disabled]="!newRes.salleId || !newRes.dateReservation || !newRes.heureDebut || !newRes.heureFin"
                      class="w-full py-4 bg-gradient-to-r from-indigo-500 to-pink-500 text-white font-bold rounded-2xl hover:shadow-2xl hover:shadow-indigo-500/40 transition-all duration-300 active:scale-95 flex items-center justify-center gap-2">
                <span class="flex items-center gap-2">
                  <mat-icon class="text-lg">calendar_today</mat-icon>
                  Confirmer la réservation
                </span>
              </button>
            </form>
          </div>
        </mat-card>
      </div>
    </div>
  `,
  styles: []
})
export class FormulaireReservationComponent implements OnInit {
  salles: Salle[] = [];
  newRes: any = { salleId: null, dateReservation: '', heureDebut: '', heureFin: '', motif: '' };
  currentUser: any = null;

  constructor(private salleService: SalleService,
              private resService: ReservationService,
              public authService: AuthService) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadSalles();
  }

  loadSalles() {
    this.salleService.getAll().subscribe((s: Salle[]) => this.salles = s);
  }

  submit() {
    const userId = this.currentUser?.id;
    if (!userId) {
      Swal.fire('Erreur', 'Utilisateur non connecté', 'error');
      return;
    }
    const res = {
      salleId: this.newRes.salleId,
      utilisateurId: userId,
      dateReservation: this.newRes.dateReservation,
      heureDebut: this.newRes.heureDebut,
      heureFin: this.newRes.heureFin,
      motif: this.newRes.motif
    };
    this.resService.create(res).subscribe({
      next: () => {
        Swal.fire({
          title: 'Succès !',
          text: 'Réservation créée avec succès (en attente de validation)',
          icon: 'success',
          confirmButtonColor: '#10b981'
        });
        this.newRes = { salleId: null, dateReservation: '', heureDebut: '', heureFin: '', motif: '' };
      },
      error: (err: any) => {
        if (err.status === 409) {
          Swal.fire({
            title: 'Salle déjà réservée',
            text: 'Cette salle est déjà réservée pour ce créneau horaire.',
            icon: 'warning',
            confirmButtonColor: '#f59e0b'
          });
        } else {
          Swal.fire({
            title: 'Erreur',
            text: 'Échec lors de la création de la réservation',
            icon: 'error',
            confirmButtonColor: '#ef4444'
          });
        }
      }
    });
  }
}
