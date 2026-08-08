import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient, private router: Router) {}

  private saveSession(token: string, role: string) {
    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
  }

  private handleError(err: any) {
    return throwError(() => err);
  }

  loginUser(email: string, password: string) {
    return this.http.post<{ token: string; role: string }>(`${this.base}/login`, { email, password })
      .pipe(tap(res => this.saveSession(res.token, 'user')), catchError(this.handleError));
  }

  loginAdmin(email: string, password: string, adminCode: string) {
    return this.http.post<{ token: string; role: string }>(`${this.base}/login`, { email, password, adminCode })
      .pipe(tap(res => this.saveSession(res.token, 'admin')), catchError(this.handleError));
  }

  loginOwner(email: string, password: string) {
    return this.http.post<{ token: string; role: string }>(`${this.base}/login`, { email, password })
      .pipe(tap(res => this.saveSession(res.token, 'owner')), catchError(this.handleError));
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    this.router.navigate(['/login']);
  }

  getToken() {
    return localStorage.getItem('token');
  }

  getRole() {
    return localStorage.getItem('role');
  }

  isLoggedIn() {
    return !!localStorage.getItem('token');
  }
}