import { Routes } from '@angular/router';
import { BlankComponent } from './layouts/blank/blank.component';
import { FullComponent } from './layouts/full/full.component';
import { DashboardComponent } from './pages/ui-components/dashboard/dashboard.component';
import { LoginComponent } from './pages/authentication/login/login.component';

export const routes: Routes = [
  {
    path: '',
    component: FullComponent,
    children: [
      { path: '', redirectTo: '/tableauBord', pathMatch: 'full' },
      { path: 'tableauBord', component: DashboardComponent },
      {
        path: 'tableauBord',
        loadChildren: () =>
          import('./pages/pages.routes').then((m) => m.PagesRoutes),
      },
      {
        path: 'ui-components',
        loadChildren: () =>
          import('./pages/ui-components/ui-components.routes').then(
            (m) => m.UiComponentsRoutes
          ),
      },
    ],
  },
  {
    path: 'authentication',
    component: BlankComponent,
    children: [
      { path: 'login', component: LoginComponent },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },
  { path: 'login', redirectTo: '/ui-components/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/tableauBord' },
];
