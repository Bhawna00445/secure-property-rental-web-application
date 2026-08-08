import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  accountType: 'user' | 'owner' = 'user';

  name      = '';
  email     = '';
  password  = '';
  licenseNo = '';

  errorMsg   = '';
  successMsg = '';
  loading    = false;

  constructor(private http: HttpClient, private router: Router) {}

  selectType(type: 'user' | 'owner') {
    this.accountType = type;
    this.errorMsg    = '';
    this.successMsg  = '';
    this.licenseNo   = '';
  }

  onRegister() {
    this.errorMsg   = '';
    this.successMsg = '';

    if (!this.name.trim() || !this.email.trim() || !this.password.trim()) {
      this.errorMsg = 'Please fill in all required fields.';
      return;
    }

    if (this.accountType === 'owner' && !this.licenseNo.trim()) {
      this.errorMsg = 'License number is required for property owners.';
      return;
    }

    this.loading = true;

    const endpoint = this.accountType === 'owner'
      ? 'http://localhost:8080/api/auth/owner/register'
      : 'http://localhost:8080/api/auth/user/register';

    const payload: any = {
      name:     this.name.trim(),
      email:    this.email.trim(),
      password: this.password
    };
    if (this.accountType === 'owner') payload.licenseNo = this.licenseNo.trim();

    this.http.post<{ message: string }>(endpoint, payload).subscribe({
      next: (res) => {
        this.loading    = false;
        this.successMsg = res.message; // shows the backend message directly
        // Owners see "awaiting approval" message — don't auto-redirect
        if (this.accountType === 'user') {
          setTimeout(() => this.router.navigate(['/login']), 1500);
        }
      },
      error: (err) => {
        this.loading  = false;
        this.errorMsg = err.error?.message || 'Registration failed. Please try again.';
      }
    });
  }
}