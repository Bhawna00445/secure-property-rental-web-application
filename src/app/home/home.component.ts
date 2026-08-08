import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Home } from '../interface/home';
import { ModelserviceService } from '../service/modelservice.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  standalone: false
})
export class HomeComponent implements OnInit {
  models: Home[] = [];
  currentYear = new Date().getFullYear();

  constructor(
    private service: ModelserviceService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const token = localStorage.getItem('token');
    if (!token) {
      this.router.navigate(['/login'], { replaceUrl: true });
      return;
    }
    this.loadProperties();
  }

  loadProperties(): void {
    this.service.getAllModel().subscribe({
      next: (data: Home[]) => {
        this.models = data;
      },
      error: (err) => console.error('Error loading properties:', err)
    });
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}