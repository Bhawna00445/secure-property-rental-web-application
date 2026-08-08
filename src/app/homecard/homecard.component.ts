import { Component, Input } from '@angular/core';
import { Home } from '../interface/home';
import { Router } from '@angular/router';

@Component({
  selector: 'app-homecard',
  standalone: false,
  templateUrl: './homecard.component.html',
  styleUrl: './homecard.component.css'
})
export class HomecardComponent {
  @Input() home?: Home;

  constructor(private router: Router) {}

  rent() {
    const token = localStorage.getItem('token');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }
    this.router.navigate(['/rent', this.home?._id]);
  }
}