import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-owner-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard">

      <!-- Header -->
      <header class="dash-header">
        <div class="header-left">
          <span class="header-icon">🏢</span>
          <div>
            <h1>Owner Dashboard</h1>
            <p>Manage your property listings</p>
          </div>
        </div>
        <div class="header-right">
          <button class="btn-add" (click)="showForm = !showForm">
            {{ showForm ? '✖ Cancel' : '➕ Add Property' }}
          </button>
          <button class="btn-logout" (click)="logout()">Logout</button>
        </div>
      </header>

      <!-- Add Property Form Panel -->
      <div class="add-panel" *ngIf="showForm">
        <div class="panel-header">
          <h2>🏠 Submit New Property</h2>
          <p class="panel-sub">Your property will be reviewed by an admin before going live.</p>
        </div>

        <div class="error-box" *ngIf="submitError">⚠️ {{ submitError }}</div>
        <div class="success-box" *ngIf="submitSuccess">✅ {{ submitSuccess }}</div>

        <div class="form-grid">

          <div class="form-group">
            <label>Property Name *</label>
            <input type="text" [(ngModel)]="newProperty.homeName"
              placeholder="e.g. Sunrise Villa" class="form-input" />
          </div>

          <div class="form-group">
            <label>Price *</label>
            <input type="text" [(ngModel)]="newProperty.price"
              placeholder="e.g. ₹45,00,000" class="form-input" />
          </div>

          <div class="form-group">
            <label>Location *</label>
            <input type="text" [(ngModel)]="newProperty.location"
              placeholder="e.g. Koramangala, Bengaluru" class="form-input" />
          </div>

          <div class="form-group">
            <label>Property Type</label>
            <select [(ngModel)]="newProperty.type" class="form-input">
              <option value="">Select type</option>
              <option value="Apartment">Apartment</option>
              <option value="Villa">Villa</option>
              <option value="House">House</option>
              <option value="Plot">Plot</option>
              <option value="Commercial">Commercial</option>
            </select>
          </div>

          <div class="form-group">
            <label>Bedrooms</label>
            <input type="number" [(ngModel)]="newProperty.bedrooms"
              placeholder="e.g. 3" class="form-input" min="0" />
          </div>

          <div class="form-group">
            <label>Bathrooms</label>
            <input type="number" [(ngModel)]="newProperty.bathrooms"
              placeholder="e.g. 2" class="form-input" min="0" />
          </div>

          <div class="form-group full-width">
            <label>Image URL *</label>
            <input type="text" [(ngModel)]="newProperty.src"
              placeholder="https://example.com/image.jpg" class="form-input" />
          </div>

          <div class="form-group full-width">
            <label>Description *</label>
            <textarea [(ngModel)]="newProperty.description"
              placeholder="Describe the property — size, features, amenities..."
              class="form-input" rows="4"></textarea>
          </div>

        </div>

        <div class="form-actions">
          <button class="btn-submit" (click)="submitProperty()" [disabled]="submitting">
            {{ submitting ? 'Submitting...' : '🚀 Submit for Approval' }}
          </button>
        </div>
      </div>

      <!-- My Properties Section -->
      <div class="my-listings">
        <div class="section-header">
          <h2>📋 My Listings</h2>
          <div class="legend">
            <span class="badge pending">Pending</span>
            <span class="badge approved">Approved</span>
            <span class="badge rejected">Rejected</span>
          </div>
        </div>

        <div *ngIf="loadingProps" class="loading-msg">Loading your properties...</div>

        <div *ngIf="!loadingProps && properties.length === 0" class="empty-state">
          <div class="empty-icon">🏗️</div>
          <p>You haven't listed any properties yet.</p>
          <button class="btn-add-empty" (click)="showForm = true">Add Your First Property</button>
        </div>

        <div class="property-grid" *ngIf="properties.length > 0">
          <div class="property-card" *ngFor="let p of properties">
            <div class="card-img-wrapper">
              <img [src]="p.src || 'https://placehold.co/400x220/e2e8f0/94a3b8?text=No+Image'" alt="property" />
              <span class="status-badge" [ngClass]="{
                'badge-pending':  p.status === 'pending',
                'badge-approved': p.status === 'approved',
                'badge-rejected': p.status === 'rejected'
              }">
                {{ p.status === 'pending' ? '⏳ Pending' :
                   p.status === 'approved' ? '✅ Live' : '❌ Rejected' }}
              </span>
            </div>
            <div class="card-body">
              <h3>{{ p.homeName }}</h3>
              <div class="card-meta">
                <span>📍 {{ p.location || '—' }}</span>
                <span>🛏 {{ p.bedrooms ?? '—' }} &nbsp; 🚿 {{ p.bathrooms ?? '—' }}</span>
              </div>
              <div class="card-price">₹ {{ p.price }}</div>
              <p class="card-desc">{{ p.description }}</p>
              <div class="rejection-note" *ngIf="p.status === 'rejected'">
                ⚠️ This listing was rejected. Edit and resubmit or contact admin.
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@700&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }
    .dashboard { font-family: 'DM Sans', sans-serif; min-height: 100vh; background: #f3f4f8; }

    /* Header */
    .dash-header {
      display: flex; justify-content: space-between; align-items: center;
      background: linear-gradient(135deg, #0d1f1a 0%, #0a2e20 100%);
      color: #fff; padding: 20px 32px; gap: 16px; flex-wrap: wrap;
    }
    .header-left { display: flex; align-items: center; gap: 16px; }
    .header-icon { font-size: 32px; }
    .header-left h1 { font-size: 22px; font-weight: 700; }
    .header-left p { font-size: 13px; color: rgba(255,255,255,0.5); margin-top: 2px; }
    .header-right { display: flex; gap: 12px; align-items: center; }
    .btn-add {
      background: linear-gradient(135deg, #10b981, #059669); color: #fff;
      border: none; padding: 10px 20px; border-radius: 10px; font-weight: 600;
      font-size: 14px; cursor: pointer; transition: all 0.2s;
      font-family: 'DM Sans', sans-serif;
    }
    .btn-add:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(16,185,129,0.4); }
    .btn-logout {
      background: rgba(255,255,255,0.1); color: #fff; border: 1px solid rgba(255,255,255,0.2);
      padding: 10px 20px; border-radius: 10px; font-size: 14px; cursor: pointer;
      font-family: 'DM Sans', sans-serif; transition: all 0.2s;
    }
    .btn-logout:hover { background: rgba(255,255,255,0.2); }

    /* Add Panel */
    .add-panel {
      margin: 24px 32px; background: #fff; border-radius: 16px;
      padding: 28px 32px; box-shadow: 0 4px 24px rgba(0,0,0,0.08);
      animation: slideDown 0.3s ease;
    }
    @keyframes slideDown { from { opacity:0; transform:translateY(-12px); } to { opacity:1; transform:translateY(0); } }
    .panel-header { margin-bottom: 24px; }
    .panel-header h2 { font-size: 20px; font-weight: 700; color: #1a1a2e; }
    .panel-sub { font-size: 13px; color: #888; margin-top: 4px; }

    .error-box {
      background: rgba(220,50,50,0.08); border: 1px solid rgba(220,50,50,0.2);
      border-radius: 10px; padding: 12px 16px; color: #dc2626; font-size: 13px; margin-bottom: 16px;
    }
    .success-box {
      background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.2);
      border-radius: 10px; padding: 12px 16px; color: #059669; font-size: 13px; margin-bottom: 16px;
    }

    .form-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 16px;
    }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group.full-width { grid-column: 1 / -1; }
    .form-group label { font-size: 13px; font-weight: 600; color: #374151; }
    .form-input {
      padding: 12px 14px; border: 1.5px solid #e5e7eb; border-radius: 10px;
      font-size: 14px; font-family: 'DM Sans', sans-serif; color: #111;
      outline: none; transition: border 0.2s; width: 100%;
    }
    .form-input:focus { border-color: #10b981; }
    .form-input::placeholder { color: #c4c8d0; }
    textarea.form-input { resize: vertical; }

    .form-actions { margin-top: 20px; display: flex; justify-content: flex-end; }
    .btn-submit {
      background: linear-gradient(135deg, #10b981, #059669); color: #fff;
      border: none; padding: 13px 28px; border-radius: 10px; font-weight: 700;
      font-size: 15px; cursor: pointer; transition: all 0.2s;
      font-family: 'DM Sans', sans-serif; box-shadow: 0 6px 16px rgba(16,185,129,0.35);
    }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; box-shadow: none; }
    .btn-submit:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(16,185,129,0.45); }

    /* My Listings */
    .my-listings { padding: 24px 32px; }
    .section-header {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;
    }
    .section-header h2 { font-size: 20px; font-weight: 700; color: #1a1a2e; }
    .legend { display: flex; gap: 10px; }

    .badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .badge.pending  { background: rgba(234,179,8,0.12); color: #b45309; }
    .badge.approved { background: rgba(16,185,129,0.12); color: #047857; }
    .badge.rejected { background: rgba(239,68,68,0.12); color: #b91c1c; }

    .loading-msg { color: #888; padding: 40px; text-align: center; }

    .empty-state { text-align: center; padding: 60px 20px; color: #888; }
    .empty-icon { font-size: 48px; margin-bottom: 12px; }
    .empty-state p { font-size: 15px; }
    .btn-add-empty {
      margin-top: 16px; background: #10b981; color: #fff; border: none;
      padding: 10px 24px; border-radius: 10px; font-size: 14px; font-weight: 600;
      cursor: pointer; font-family: 'DM Sans', sans-serif;
    }

    .property-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px;
    }
    .property-card {
      background: #fff; border-radius: 14px; overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.07); transition: transform 0.2s;
    }
    .property-card:hover { transform: translateY(-4px); }

    .card-img-wrapper { position: relative; }
    .card-img-wrapper img { width: 100%; height: 180px; object-fit: cover; }
    .status-badge {
      position: absolute; top: 10px; right: 10px;
      padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700;
    }
    .badge-pending  { background: rgba(234,179,8,0.9); color: #78350f; }
    .badge-approved { background: rgba(16,185,129,0.9); color: #fff; }
    .badge-rejected { background: rgba(239,68,68,0.9); color: #fff; }

    .card-body { padding: 16px; }
    .card-body h3 { font-size: 16px; font-weight: 700; color: #1a1a2e; margin-bottom: 8px; }
    .card-meta { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: #6b7280; }
    .card-price { font-size: 17px; font-weight: 700; color: #10b981; margin: 10px 0 6px; }
    .card-desc { font-size: 13px; color: #888; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .rejection-note {
      margin-top: 10px; font-size: 12px; color: #b91c1c;
      background: rgba(239,68,68,0.08); border-radius: 8px; padding: 8px 12px;
    }

    @media (max-width: 768px) {
      .dash-header { padding: 16px 20px; }
      .add-panel, .my-listings { margin: 16px 20px; padding: 20px; }
      .form-grid { grid-template-columns: 1fr; }
      .form-group.full-width { grid-column: auto; }
    }
  `]
})
export class OwnerDashboardComponent implements OnInit {
  properties: any[] = [];
  loadingProps = false;
  showForm = false;
  submitting = false;
  submitError = '';
  submitSuccess = '';

  newProperty = {
    homeName: '', src: '', description: '',
    price: '', location: '', bedrooms: null as number | null,
    bathrooms: null as number | null, type: ''
  };

  private apiBase = 'http://localhost:8080/api';

  constructor(public auth: AuthService, private http: HttpClient, private router: Router) {}

  ngOnInit() {
    this.loadMyProperties();
  }

  getHeaders() {
    return new HttpHeaders({ Authorization: `Bearer ${localStorage.getItem('token')}` });
  }

  loadMyProperties() {
    this.loadingProps = true;
    this.http.get<any[]>(`${this.apiBase}/properties/my`, { headers: this.getHeaders() }).subscribe({
      next: data => { this.properties = data; this.loadingProps = false; },
      error: () => { this.properties = []; this.loadingProps = false; }
    });
  }

  submitProperty() {
    this.submitError = '';
    this.submitSuccess = '';

    const { homeName, src, description, price } = this.newProperty;
    if (!homeName || !src || !description || !price) {
      this.submitError = 'Please fill in all required fields (Name, Image URL, Description, Price).';
      return;
    }

    this.submitting = true;
    this.http.post<any>(`${this.apiBase}/properties`, this.newProperty, { headers: this.getHeaders() }).subscribe({
      next: (data) => {
        this.properties.unshift(data);
        this.submitting = false;
        this.submitSuccess = 'Property submitted! It will appear on the site once approved by an admin.';
        this.showForm = false;
        this.resetForm();
      },
      error: (err) => {
        this.submitError = err.error?.message || 'Submission failed. Please try again.';
        this.submitting = false;
      }
    });
  }

  resetForm() {
    this.newProperty = {
      homeName: '', src: '', description: '',
      price: '', location: '', bedrooms: null, bathrooms: null, type: ''
    };
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/owner/login']);
  }
}