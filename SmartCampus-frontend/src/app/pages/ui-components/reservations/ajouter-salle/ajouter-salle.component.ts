import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import Swal from 'sweetalert2';
import { SalleService } from '../../../../services/salle.service';
import { Salle } from '../../../../models/reservation.model';

@Component({
  selector: 'app-ajouter-salle',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-100 px-4 py-12">
      <div class="max-w-2xl mx-auto">
        <!-- Header -->
        <div class="mb-10">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center shadow-lg shadow-pink-500/40">
              <span class="material-icons text-white text-xl">add_circle</span>
            </div>
            <div>
              <h1 class="text-4xl font-bold text-gray-900 tracking-tight">Ajouter une Salle</h1>
              <p class="text-gray-600 text-sm">Créer une nouvelle salle (réservé à l'administrateur)</p>
            </div>
          </div>
        </div>

        <mat-card class="rounded-3xl bg-white/80 backdrop-blur border border-indigo-100 shadow-sm p-8 md:p-12">
          <form class="space-y-6" (ngSubmit)="addSalle()">
            <mat-form-field appearance="outline" class="w-full">
              <mat-label>🏷️ Nom de la salle</mat-label>
              <input matInput [(ngModel)]="salle.nom" name="nom" placeholder="Ex: Salle Informatique A101" required>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>👥 Capacité</mat-label>
              <input matInput type="number" [(ngModel)]="salle.capacite" name="capacite" placeholder="Ex: 30" required>
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>📍 Localisation</mat-label>
              <input matInput [(ngModel)]="salle.localisation" name="localisation" placeholder="Ex: Bâtiment A - 1er étage">
            </mat-form-field>

            <mat-form-field appearance="outline" class="w-full">
              <mat-label>📝 Description</mat-label>
              <textarea matInput [(ngModel)]="salle.description" name="description" rows="3" placeholder="Décrivez la salle..."></textarea>
            </mat-form-field>

            <button mat-raised-button type="submit"
                    [disabled]="!salle.nom || !salle.capacite"
                    class="w-full py-4 bg-gradient-to-r from-indigo-500 to-pink-500 text-white font-bold rounded-2xl hover:shadow-2xl hover:shadow-indigo-500/40 transition-all duration-300 active:scale-95 flex items-center justify-center gap-2">
              <span class="flex items-center gap-2">
                <mat-icon class="text-lg">add</mat-icon> Créer la salle
              </span>
            </button>
          </form>
        </mat-card>
      </div>
    </div>
  `,
  styles: []
})
export class AjouterSalleComponent implements OnInit {
  salle: any = { nom: '', capacite: null, localisation: '', description: '' };

  constructor(private salleService: SalleService) {}

  ngOnInit() {}

  addSalle() {
    if (!this.salle.nom || !this.salle.capacite) {
      Swal.fire({
        title: 'Erreur',
        text: 'Le nom et la capacité sont requis',
        icon: 'error',
        confirmButtonColor: '#ef4444'
      });
      return;
    }
    this.salleService.create(this.salle).subscribe({
      next: () => {
        Swal.fire({
          title: 'Succès !',
          text: 'Salle ajoutée avec succès',
          icon: 'success',
          confirmButtonColor: '#10b981'
        });
        this.salle = { nom: '', capacite: null, localisation: '', description: '' };
      },
      error: () => Swal.fire({
        title: 'Erreur',
        text: 'Échec lors de l\'ajout de la salle',
        icon: 'error',
        confirmButtonColor: '#ef4444'
      })
    });
  }
}
