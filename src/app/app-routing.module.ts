import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/auth/login/login.component';
import { RegisterComponent } from './pages/auth/register/register.component';
import { HomeComponent } from './home/home.component';
import { AdminDashboardComponent } from './pages/dashboard/admin-dashboard/admin-dashboard.component';
import { OwnerDashboardComponent } from './pages/dashboard/owner-dashboard/owner-dashboard.component';
import { AuthGuard } from './guards/auth.guard';
import { RentComponent } from './rent/rent.component';

// Add this to your routes array:


const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Auth — one page each
  { path: 'login',    component: LoginComponent },
  { path: 'register', component: RegisterComponent },   // user & owner both register here

  // Protected
  { path: 'home',            component: HomeComponent,           canActivate: [AuthGuard], data: { role: 'user'  } },
  { path: 'rent/:id', component: RentComponent, canActivate: [AuthGuard], data: { role: 'user' } },
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [AuthGuard], data: { role: 'admin' } },
  { path: 'owner/dashboard', component: OwnerDashboardComponent, canActivate: [AuthGuard], data: { role: 'owner' } },

  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}