import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const expectedRole = route.data['role'] as 'admin' | 'user' | undefined;
    const userRole = this.auth.getUserRole();

    if (!expectedRole || userRole === expectedRole) {
      return true;
    }

    this.router.navigate(['/login']);
    return false;
  }
}