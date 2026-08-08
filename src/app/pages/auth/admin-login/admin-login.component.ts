import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <h2>Admin Login</h2>
        <p class="sub">For administrators only</p>

        <div *ngIf="error" class="error-msg">{{ error }}</div>

        <input [(ngModel)]="email"     type="email"    placeholder="Admin Email" />
        <input [(ngModel)]="password"  type="password" placeholder="Password" />
        <input [(ngModel)]="adminCode" type="text"     placeholder="Admin Code" />

        <button (click)="login()" [disabled]="loading">
          {{ loading ? 'Logging in…' : 'Login as Admin' }}
        </button>

        <div class="links">
          <a routerLink="/login">User Login</a> &nbsp;·&nbsp;
          <a routerLink="/owner/login">Owner Login</a>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['../auth.styles.css']
})
export class AdminLoginComponent {
  email = ''; password = ''; adminCode = ''; error = ''; loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    this.error = ''; this.loading = true;
    this.auth.loginAdmin(this.email, this.password, this.adminCode).subscribe({
      next: () => this.router.navigate(['/admin/dashboard']),
      error: err => { this.error = err.error?.message || 'Login failed'; this.loading = false; }
    });
  }
}