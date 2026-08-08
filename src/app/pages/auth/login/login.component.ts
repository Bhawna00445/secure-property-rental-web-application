import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email = '';
  password = '';
  adminCode = '';
  showAdminField = false;
  errorMsg = '';
  loading = false;

  constructor(private http: HttpClient, private router: Router) {}

  onEmailInput(event: Event) {
    const raw = (event.target as HTMLInputElement).value;
    const match = raw.match(/\[([^\]]+)\]\([^)]+\)/);
    this.email = match ? match[1] : raw;
  }

  onPasswordInput() {
    if (this.email.trim() && this.password.trim()) {
      this.checkIfAdmin();
    }
  }

  checkIfAdmin() {
    this.showAdminField = this.email.toLowerCase().includes('admin');
  }

  onLogin() {
    this.errorMsg = '';
    if (!this.email || !this.password) {
      this.errorMsg = 'Please enter your email and password.';
      return;
    }
    this.loading = true;
    const payload: any = { email: this.email.trim(), password: this.password };
    if (this.adminCode.trim()) { payload.adminCode = this.adminCode.trim(); }
    this.http.post<{ token: string; role: string }>('http://localhost:8080/api/auth/login', payload)
      .subscribe({
        next: ({ token, role }) => {
          localStorage.setItem('token', token);
          localStorage.setItem('role', role);
          this.loading = false;
          if (role === 'admin') this.router.navigate(['/admin/dashboard']);
          else if (role === 'owner') this.router.navigate(['/owner/dashboard']);
          else this.router.navigate(['/home']);
        },
        error: (err) => {
          this.loading = false;
          this.errorMsg = err.error?.message || 'Login failed. Please try again.';
        }
      });
  }
}
