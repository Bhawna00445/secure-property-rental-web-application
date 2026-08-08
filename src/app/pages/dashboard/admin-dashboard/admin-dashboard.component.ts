import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {

  pendingOwners:      any[] = [];
  pendingProperties:  any[] = [];
  allProperties:      any[] = [];
  filteredProperties: any[] = [];

  loading      = false;
  loadingProps = false;
  loadingAll   = false;

  // Filter tabs for "All Properties" section
  activeFilter = 'all';
  activeTab = 'owners';
  filterTabs = [
    { label: '🗂 All',      value: 'all'      },
    { label: '✅ Approved', value: 'approved' },
    { label: '⏳ Pending',  value: 'pending'  },
    { label: '❌ Rejected', value: 'rejected' },
  ];

  // Toast
  toastMsg     = '';
  toastIsError = false;
  private toastTimer: any;

  private apiBase = 'http://localhost:8080/api';

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit() {
    if (localStorage.getItem('role') !== 'admin') {
      this.router.navigate(['/admin/login']);
      return;
    }
    this.loadPendingOwners();
    this.loadPendingProperties();
    this.loadAllProperties();
  }

  // ── Approved count for stats card ────────────────────────────────
  get approvedCount(): number {
    return this.allProperties.filter(p => p.status === 'approved').length;
  }

  // ── HTTP headers ──────────────────────────────────────────────────
  getHeaders() {
    return new HttpHeaders({ Authorization: `Bearer ${localStorage.getItem('token')}` });
  }

  // ── Toast helper ──────────────────────────────────────────────────
  showToast(msg: string, isError = false) {
    this.toastMsg     = msg;
    this.toastIsError = isError;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => (this.toastMsg = ''), 3500);
  }

  // ── Smooth scroll to section ──────────────────────────────────────
  scrollTo(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // ── Filter tabs ───────────────────────────────────────────────────
  setFilter(value: string) {
    this.activeFilter = value;
    this.filteredProperties = value === 'all'
      ? this.allProperties
      : this.allProperties.filter(p => p.status === value);
  }

  // ════════════════════════════════════════════════════════════════
  //  OWNER ACTIONS
  // ════════════════════════════════════════════════════════════════

  loadPendingOwners() {
    this.loading = true;
    this.http
      .get<any[]>(`${this.apiBase}/admin/pending-owners`, { headers: this.getHeaders() })
      .subscribe({
        next:  data => { this.pendingOwners = data; this.loading = false; },
        error: err  => { console.error(err);         this.loading = false; }
      });
  }

  approveOwner(id: string) {
    this.http
      .put(`${this.apiBase}/admin/approve-owner/${id}`, {}, { headers: this.getHeaders() })
      .subscribe({
        next:  () => { this.showToast('Owner approved ✅'); this.loadPendingOwners(); },
        error: err => { console.error(err); this.showToast('Failed to approve owner', true); }
      });
  }

  rejectOwner(id: string) {
    this.http
      .put(`${this.apiBase}/admin/reject-owner/${id}`, {}, { headers: this.getHeaders() })
      .subscribe({
        next:  () => { this.showToast('Owner rejected ❌'); this.loadPendingOwners(); },
        error: err => { console.error(err); this.showToast('Failed to reject owner', true); }
      });
  }

  removeOwner(id: string) {
    if (!confirm('This will permanently delete the owner and ALL their properties. Continue?')) return;
    this.http
      .delete(`${this.apiBase}/admin/remove-owner/${id}`, { headers: this.getHeaders() })
      .subscribe({
        next: (res: any) => {
          this.showToast(`Owner removed. ${res.deletedProperties ?? 0} properties also deleted. 🗑️`);
          this.loadPendingOwners();
          this.loadAllProperties();
          this.loadPendingProperties();
        },
        error: err => { console.error(err); this.showToast('Failed to remove owner', true); }
      });
  }

  // ════════════════════════════════════════════════════════════════
  //  PROPERTY ACTIONS
  // ════════════════════════════════════════════════════════════════

  loadPendingProperties() {
    this.loadingProps = true;
    this.http
      .get<any[]>(`${this.apiBase}/admin/properties/pending`, { headers: this.getHeaders() })
      .subscribe({
        next:  data => { this.pendingProperties = data; this.loadingProps = false; },
        error: err  => { console.error(err);             this.loadingProps = false; }
      });
  }

  approveProperty(id: string) {
    this.http
      .put(`${this.apiBase}/properties/${id}/approve`, {}, { headers: this.getHeaders() })
      .subscribe({
        next: () => {
          this.showToast('Property approved and published! ✅');
          this.loadPendingProperties();
          this.loadAllProperties();
        },
        error: err => { console.error(err); this.showToast('Failed to approve property', true); }
      });
  }

  rejectProperty(id: string) {
    this.http
      .put(`${this.apiBase}/properties/${id}/reject`, {}, { headers: this.getHeaders() })
      .subscribe({
        next: () => {
          this.showToast('Property rejected ❌');
          this.loadPendingProperties();
          this.loadAllProperties();
        },
        error: err => { console.error(err); this.showToast('Failed to reject property', true); }
      });
  }

  loadAllProperties() {
    this.loadingAll = true;
    this.http
      .get<any[]>(`${this.apiBase}/admin/properties`, { headers: this.getHeaders() })
      .subscribe({
        next: data => {
          this.allProperties      = data;
          this.filteredProperties = this.activeFilter === 'all'
            ? data
            : data.filter(p => p.status === this.activeFilter);
          this.loadingAll = false;
        },
        error: err => { console.error(err); this.loadingAll = false; }
      });
  }

  // Deletes permanently — removed property will no longer show on user home page
  deleteProperty(id: string, name: string) {
    if (!confirm(`Delete "${name}"? This will remove it from the user page immediately.`)) return;
    this.http
      .delete(`${this.apiBase}/admin/remove-property/${id}`, { headers: this.getHeaders() })
      .subscribe({
        next: () => {
          this.showToast(`"${name}" deleted 🗑️`);
          // Remove from both lists immediately — no reload needed
          this.allProperties      = this.allProperties.filter(p => p._id !== id);
          this.pendingProperties  = this.pendingProperties.filter(p => p._id !== id);
          this.filteredProperties = this.filteredProperties.filter(p => p._id !== id);
        },
        error: err => { console.error(err); this.showToast('Failed to delete property', true); }
      });
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/admin/login']);
  }
}