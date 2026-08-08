import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const token = localStorage.getItem('token');
    const role  = localStorage.getItem('role');

    if (!token) {
      this.router.navigate(['/login']);
      return false;
    }

    const expectedRole = route.data['role'];
    if (expectedRole && role !== expectedRole) {
      // Redirect to correct login based on actual role
      if (role === 'admin')  this.router.navigate(['/admin/dashboard']);
      else if (role === 'owner') this.router.navigate(['/owner/dashboard']);
      else this.router.navigate(['/home']);
      return false;
    }

    return true;
  }
}