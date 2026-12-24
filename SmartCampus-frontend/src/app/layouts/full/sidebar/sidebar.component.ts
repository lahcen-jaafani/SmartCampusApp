import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Subscription } from 'rxjs';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatIconModule } from '@angular/material/icon';
import { MaterialModule } from 'src/app/material.module';
import { NavItem } from './nav-item/nav-item';
import { NavService } from '../../../services/nav.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [TablerIconsModule, MaterialModule, MatIconModule],
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent implements OnInit, OnDestroy {
  navItems: NavItem[] = [];
  isLoggedIn = false;
  private userSub?: Subscription;

  @Input() showToggle = true;
  @Output() toggleMobileNav = new EventEmitter<void>();
  @Output() toggleCollapsed = new EventEmitter<void>();

  constructor(private navService: NavService, private authService: AuthService) {}

  ngOnInit(): void {
    this.navItems = this.navService.getFilteredNavItems();
    this.isLoggedIn = this.authService.isAuthenticated();
    this.userSub = this.authService.getCurrentUser$().subscribe((user) => {
      this.isLoggedIn = !!user;
      this.navItems = this.navService.getFilteredNavItems();
    });
  }

  ngOnDestroy(): void {
    this.userSub?.unsubscribe();
  }
}
