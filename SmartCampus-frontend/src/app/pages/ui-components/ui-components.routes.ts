import { Routes } from '@angular/router';
import { AuthGuard } from '../../guards/auth.guard';
import { RoleGuard } from '../../guards/role.guard';
import { LoginComponent } from '../authentication/login/login.component';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { AddStudentComponent } from './add-student/add-student.component';
import { AddProfComponent } from './add-prof/add-prof.component';
import { AddAdminComponent } from './add-admin/add-admin.component';
import { AbsencesComponent } from './absences/absences.component';
import { DepartementDetailsComponent } from './departement-details/departement-details.component';
import { AddPostComponent } from './add-post/add-post.component';
import { DepartmentsManagmentComponent } from './departments-managment/departments-managment.component';
import { DepartmentsComponent } from './departments/departments.component';
import { AddModuleComponent } from './add-module/add-module.component';
import { ModulesComponent } from './modules/modules.component';
import { MajorManagmaentComponent } from './major-managmaent/major-managmaent.component';
import { AddMajorComponent } from './add-major/add-major.component';
import { MajorsComponent } from './majors/majors.component';
import { AnouncesComponent } from './anounces/anounces.component';
import { AppTablesComponent } from './tables/tables.component';
import { AnonceCrudComponent } from './announces-detaille/announces-detaille.component';
import { MesAbsencesComponent } from './mes-absences/mes-absences.component';
import { AbsencesForProfComponent } from './absences-for-prof/absences-for-prof.component';
import { NotesComponent } from './notes/notes.component';
import { NotesForProfComponent } from './notes-for-prof/notes-for-prof.component';
import { NoteForAdminComponent } from './note-for-admin/note-for-admin.component';
import { NoteForStudentComponent } from './note-for-student/note-for-student.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { SallesDisponiblesComponent } from './reservations/salles-disponibles/salles-disponibles.component';
import { FormulaireReservationComponent } from './reservations/formulaire-reservation/formulaire-reservation.component';
import { MesReservationsComponent } from './reservations/mes-reservations/mes-reservations.component';
import { AjouterSalleComponent } from './reservations/ajouter-salle/ajouter-salle.component';
import { ToutesReservationsComponent } from './reservations/toutes-reservations/toutes-reservations.component';

export const UiComponentsRoutes: Routes = [
  {
    path: '',
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'forget-password', component: ForgetPasswordComponent },
      { path: 'reset-password', component: ResetPasswordComponent },

      { path: 'tableauBord', component: DashboardComponent },
      { path: 'anounces', component: AnouncesComponent },
      { path: 'announces-detaille/:id', component: AnonceCrudComponent },
      { path: 'departments', component: DepartmentsComponent },
      { path: 'departements/:id', component: DepartementDetailsComponent, canActivate: [AuthGuard] },
      { path: 'majors', component: MajorsComponent },
      { path: 'modules', component: ModulesComponent },

      // Administrator routes
      { path: 'add-student', component: AddStudentComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR'] } },
      { path: 'add-prof', component: AddProfComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR'] } },
      { path: 'add-admin', component: AddAdminComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR'] } },
      { path: 'add-post', component: AddPostComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR'] } },
      { path: 'add-departement', component: DepartmentsManagmentComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR'] } },
      { path: 'add-module', component: AddModuleComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR'] } },
      { path: 'add-major', component: AddMajorComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR'] } },
      { path: 'managment-majors', component: MajorManagmaentComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR'] } },
      { path: 'notes-adminstration', component: NoteForAdminComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR'] } },
      { path: 'etudiants', component: AppTablesComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR', 'PROFESSOR'] } },

      // Professor routes
      { path: 'manage-notes', component: NotesComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['PROFESSOR'] } },
      { path: 'notes-prof', component: NotesForProfComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['PROFESSOR'] } },
      { path: 'absences', component: AbsencesComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['PROFESSOR'] } },
      { path: 'absenceForProf', component: AbsencesForProfComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['PROFESSOR'] } },

      // Student routes
      { path: 'mes-notes', component: NoteForStudentComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['STUDENT'] } },
      { path: 'my-absences', component: MesAbsencesComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['STUDENT'] } },
      // Réservations salles
      { path: 'salles-disponibles', component: SallesDisponiblesComponent, canActivate: [AuthGuard] },
      { path: 'formulaire-reservation', component: FormulaireReservationComponent, canActivate: [AuthGuard] },
      { path: 'mes-reservations', component: MesReservationsComponent, canActivate: [AuthGuard] },
      { path: 'toutes-reservations', component: ToutesReservationsComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR'] } },
      { path: 'ajouter-salle', component: AjouterSalleComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['ADMINISTRATOR'] } },
    ],
  },
];
