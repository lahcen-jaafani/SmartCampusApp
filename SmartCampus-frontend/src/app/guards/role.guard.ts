import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const expectedRoles = (route.data['roles'] as string[]) || [];
    const userRole = this.authService.getUserRole();

    if (expectedRoles.length === 0 || expectedRoles.includes(userRole)) {
      return true;
    }

    this.router.navigate(['/ui-components/login']);
    return false;
  }
}
