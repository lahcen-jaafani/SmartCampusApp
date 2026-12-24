import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { TablerIconsModule } from 'angular-tabler-icons';
import { environment } from '../../../../environments/environment';
import { MajorService } from 'src/app/services/major.service';
import { Major } from 'src/app/models/major.model';
import { GenericCrudComponent } from 'src/app/pages/ui-components/generic-crud-component/generic-crud-component.component';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-topstrip',
  standalone: true,
  imports: [
    CommonModule,
    TablerIconsModule,
    MatButtonModule,
    MatMenuModule,
    MatIconModule,
    MatTooltipModule,
    RouterModule,
  ],
  templateUrl: './topstrip.component.html',
})
export class AppTopstripComponent extends GenericCrudComponent<Major> implements OnDestroy {
  backendUrl = environment.apiUrl;
  userFullName = '';
  isAuthenticated = false;
  private userSubscription?: Subscription;

  constructor(
    protected override service: MajorService,
    private router: Router,
    private authService: AuthService
  ) {
    super(service);
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.userSubscription = this.authService.getCurrentUser$().subscribe((user) => {
      if (user?.firstName && user?.lastName) {
        this.userFullName = `${user.firstName} ${user.lastName}`;
        this.isAuthenticated = true;
      } else {
        this.userFullName = '';
        this.isAuthenticated = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.userSubscription?.unsubscribe();
  }

  navigateToMajor(): void {
    this.router.navigate(['/ui-components/majors']);
  }

  logout(): void {
    this.authService.clearUser();
    this.router.navigate(['/ui-components/login']);
  }
}
