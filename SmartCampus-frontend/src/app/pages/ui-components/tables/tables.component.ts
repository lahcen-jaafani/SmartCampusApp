import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MaterialModule } from 'src/app/material.module';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { User } from 'src/app/models/User.model';
import { UserService } from 'src/app/services/user.service';
import Swal from 'sweetalert2';
import { MajorService } from 'src/app/services/major.service';
import { Major } from 'src/app/models/major.model';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatOptionModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatSelectModule } from '@angular/material/select';
import {MatToolbarModule} from "@angular/material/toolbar";
import {MatDividerModule} from "@angular/material/divider";
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { StudentService } from '../../../services/Student.service';
import { escapeHtml, generateAcademicYears, NIVEAUX } from '../../../shared/academic-options';


@Component({
  selector: 'app-tables',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatMenuModule,
    MatToolbarModule,
    MatDividerModule,
    MatOptionModule,
    MatIconModule,
    MatSelectModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    RouterModule,

  ],
  templateUrl: './tables.component.html',
})
export class AppTablesComponent implements OnInit {
  displayedColumns: string[] = [
    'cne',
    'firstName',
    'lastName',
    'email',
    'annee_universitaire',
    'phoneNumber',
    'actions',
  ];
  showResults: boolean = false; // tableau caché au départ
  dataSource: any[] = [];
  niveaux: string[] = [...NIVEAUX];
  selectedNiveau: string = '';
  selectedMajorId: number | null = null;
  years: string[] = [];
  majors: Major[] = [];
  filterBtnShadow = false;
  selectedYear: string = '';
  excelBtnShadow = false;

  constructor(private userService: UserService, private majorService: MajorService, private studentService: StudentService) {}

  ngOnInit(): void {
    this.loadMajors();
    this.years = generateAcademicYears(4, 0);
  }

  loadUsers(): void {
    this.userService.getAllStudents().subscribe({
      next: (users) => (this.dataSource = users),
      error: (err) => console.error('Erreur lors du chargement des étudiants', err),
    });
  }


  exportExcel(): void {
    if (!this.dataSource || this.dataSource.length === 0) {
      alert('Aucune donnée à exporter');
      return;
    }

    const worksheetData = this.dataSource.map((student) => ({
      Prénom: student.firstName,
      Nom: student.lastName,
      Email: student.email,
      CNE: student.cne,
      Filière: student.major?.name || '',
      'Année Universitaire': student.anneeUniversitaire,
      Téléphone: student.phoneNumber,
    }));

    // Créer une feuille Excel
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(worksheetData);

    // Créer un classeur
    const workbook: XLSX.WorkBook = {
      Sheets: { 'Étudiants': worksheet },
      SheetNames: ['Étudiants']
    };

    // Générer le buffer Excel
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

    // Sauvegarder le fichier Excel
    const data: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(data, 'liste_etudiants.xlsx');
  }


  loadMajors(): void {
    this.majorService.getAll().subscribe({
      next: (majors) => (this.majors = majors),
      error: (err) => console.error('Erreur lors du chargement des filières', err),
    });
  }

  filterStudents(): void {
    if (!this.selectedYear || !this.selectedMajorId || !this.selectedNiveau) return;

    this.studentService.getStudentsByYearAndMajor(this.selectedYear, this.selectedMajorId, this.selectedNiveau).subscribe({
      next: (data) => {
        this.dataSource = data;
        this.showResults = true; // afficher le tableau après filtrage
      },
      error: (err) => {
        console.error('Erreur lors du filtrage', err);
        this.dataSource = [];
        this.showResults = true; // même en erreur, montrer le bloc vide
      }
    });
  }
  onDelete(id: number): void {
    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: 'Cette action est irréversible !',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
    }).then((result) => {
      if (result.isConfirmed) {
        this.userService.delete(id).subscribe({
          next: () => {
            this.loadUsers();
            Swal.fire('Supprimé !', 'Utilisateur supprimé avec succès.', 'success');
          },
          error: () => Swal.fire('Erreur !', 'La suppression a échoué.', 'error'),
        });
      }
    });
  }

  onEdit(user: any): void {
    const yearValue = user.anneeUniversitaire ?? user.annee_universitaire ?? '';
    Swal.fire({
      title: 'Modifier l’utilisateur',
      html: `
        <input id="swal-input1" class="swal2-input" value="${escapeHtml(user.firstName)}" placeholder="Prénom">
        <input id="swal-input2" class="swal2-input" value="${escapeHtml(user.lastName)}" placeholder="Nom">
        <input id="swal-input3" class="swal2-input" value="${escapeHtml(user.email)}" placeholder="Email">
        <input id="swal-input4" class="swal2-input" value="${escapeHtml(user.phoneNumber)}" placeholder="Téléphone">
        <input id="swal-input5" class="swal2-input" value="${escapeHtml(user.cne)}" placeholder="CNE">
        <input id="swal-input6" class="swal2-input" value="${escapeHtml(yearValue)}" placeholder="Année Universitaire">
      `,
      showCancelButton: true,
      confirmButtonText: 'Enregistrer',
      cancelButtonText: 'Annuler',
      preConfirm: () => {
        const updatedYear = (document.getElementById('swal-input6') as HTMLInputElement).value;
        return {
          ...user,
          firstName: (document.getElementById('swal-input1') as HTMLInputElement).value,
          lastName: (document.getElementById('swal-input2') as HTMLInputElement).value,
          email: (document.getElementById('swal-input3') as HTMLInputElement).value,
          phoneNumber: (document.getElementById('swal-input4') as HTMLInputElement).value,
          cne: (document.getElementById('swal-input5') as HTMLInputElement).value,
          anneeUniversitaire: updatedYear,
          annee_universitaire: updatedYear,
        };
      },
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.userService.update(user.id, result.value).subscribe({
          next: () => {
            this.loadUsers();
            Swal.fire('Mis à jour !', 'Utilisateur modifié.', 'success');
          },
          error: () => Swal.fire('Erreur !', 'La mise à jour a échoué.', 'error'),
        });
      }
    });
  }
}
