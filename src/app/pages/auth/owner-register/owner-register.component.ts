import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-owner-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <h2>Register as Owner</h2>
        <p class="sub">Already registered? <a routerLink="/owner/login">Login</a></p>

        <div *ngIf="error"   class="error-msg">{{ error }}</div>
        <div *ngIf="success" class="success-msg">{{ success }}</div>

        <input [(ngModel)]="name"      type="text"     placeholder="Full Name" />
        <input [(ngModel)]="email"     type="email"    placeholder="Email" />
        <input [(ngModel)]="password"  type="password" placeholder="Password" />
        <input [(ngModel)]="licenseNo" type="text"     placeholder="License Number" />

        <button (click)="register()" [disabled]="loading">
          {{ loading ? 'Registering…' : 'Register' }}
        </button>
      </div>
    </div>
  `,
  styleUrls: ['../auth.styles.css']
})
export class OwnerRegisterComponent {
  name = ''; email = ''; password = ''; licenseNo = ''; error = ''; success = ''; loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  register() {
    this.error = ''; this.success = ''; this.loading = true;
    this.auth.registerOwner(this.name, this.email, this.password, this.licenseNo).subscribe({
      next: () => {
        this.success = 'Registered! Redirecting to login…';
        setTimeout(() => this.router.navigate(['/owner/login']), 1500);
      },
      error: err => { this.error = err.error?.message || 'Registration failed'; this.loading = false; }
    });
  }
}