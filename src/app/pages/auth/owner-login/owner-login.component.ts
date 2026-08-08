import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-owner-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <h2>Owner Login</h2>
        <p class="sub">Don't have an account? <a routerLink="/owner/register">Register as Owner</a></p>

        <div *ngIf="error" class="error-msg">{{ error }}</div>

        <input [(ngModel)]="email"     type="email"    placeholder="Email" />
        <input [(ngModel)]="password"  type="password" placeholder="Password" />
        <input [(ngModel)]="licenseNo" type="text"     placeholder="License Number" />

        <button (click)="login()" [disabled]="loading">
          {{ loading ? 'Logging in…' : 'Login as Owner' }}
        </button>

        <div class="links">
          <a routerLink="/login">User Login</a> &nbsp;·&nbsp;
          <a routerLink="/admin/login">Admin Login</a>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['../auth.styles.css']
})
export class OwnerLoginComponent {
  email = ''; password = ''; licenseNo = ''; error = ''; loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    this.error = ''; this.loading = true;
    this.auth.loginOwner(this.email, this.password, this.licenseNo).subscribe({
      next: () => this.router.navigate(['/owner/dashboard']),
      error: err => { this.error = err.error?.message || 'Login failed'; this.loading = false; }
    });
  }
}