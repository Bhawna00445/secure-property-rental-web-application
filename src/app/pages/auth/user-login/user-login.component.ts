import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-user-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <h2>User Login</h2>
        <p class="sub">Don't have an account? <a routerLink="/register">Register</a></p>

        <div *ngIf="error" class="error-msg">{{ error }}</div>

        <input [(ngModel)]="email"    type="email"    placeholder="Email" />
        <input [(ngModel)]="password" type="password" placeholder="Password" />

        <button (click)="login()" [disabled]="loading">
          {{ loading ? 'Logging in…' : 'Login' }}
        </button>

        <div class="links">
          <a routerLink="/admin/login">Admin Login</a> &nbsp;·&nbsp;
          <a routerLink="/owner/login">Owner Login</a>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['../auth.styles.css']
})
export class UserLoginComponent {
  email = ''; password = ''; error = ''; loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    this.error = ''; this.loading = true;
    this.auth.loginUser(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/home']),
      error: err => { this.error = err.error?.message || 'Login failed'; this.loading = false; }
    });
  }
}