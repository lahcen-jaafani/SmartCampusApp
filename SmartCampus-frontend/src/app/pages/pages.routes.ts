import { Routes } from '@angular/router';
import { DashboardComponent } from './ui-components/dashboard/dashboard.component';
import { AnouncesComponent } from './ui-components/anounces/anounces.component';

export const PagesRoutes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    data: {
      title: 'Dashboard',
      urls: [
        { title: 'Dashboard', url: 'tableauBord' },
      ],
    },
  },
  {
    path: 'tableauBord',
    component: DashboardComponent,
    data: {
      title: 'Tableau de bord',
      urls: [
        { title: 'Tableau de bord', url: 'tableauBord' },
      ],
    },
  },
  {
    path: 'anounces',
    component: AnouncesComponent,
    data: {
      title: 'Annonces',
      urls: [
        { title: 'Dashboard', url: '' },
        { title: 'Annonces', url: '/pages/ui-components/anounces' },
      ],
    },
  },
];
