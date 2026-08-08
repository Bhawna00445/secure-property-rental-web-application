import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-rent',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule],
  templateUrl: './rent.component.html',
  styleUrls: ['./rent.component.css']
})
export class RentComponent implements OnInit {
  property: any = null;
  loading = true;
  submitting = false;
  submitted = false;
  errorMsg = '';

  form = {
    name: '',
    email: '',
    phone: '',
    moveInDate: '',
    duration: '',
    message: ''
  };

  private propertyId = '';
  private apiBase = 'http://localhost:8080/api';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient
  ) {}

ngOnInit() {
  const token = localStorage.getItem('token');
  if (!token) {
    this.router.navigate(['/login']);
    return;
  }
  this.propertyId = this.route.snapshot.paramMap.get('id') || '';
  console.log('Property ID:', this.propertyId); // ADD THIS
  this.loadProperty();
}
  loadProperty() {
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };
  this.http.get<any>(`${this.apiBase}/properties/${this.propertyId}`, { headers }).subscribe({
    next: (data) => { this.property = data; this.loading = false; },
    error: () => { this.errorMsg = 'Could not load property details.'; this.loading = false; }
  });
}

  onSubmit() {
    this.errorMsg = '';
    const { name, email, phone, moveInDate, duration } = this.form;
    if (!name || !email || !phone || !moveInDate || !duration) {
      this.errorMsg = 'Please fill in all required fields.';
      return;
    }
    this.submitting = true;
    // Simulate submission (replace with real API call if you have one)
    setTimeout(() => {
      this.submitting = false;
      this.submitted = true;
    }, 1200);
  }

  goBack() {
    this.router.navigate(['/home']);
  }
}