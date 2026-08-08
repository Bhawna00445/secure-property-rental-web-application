import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { HomeComponent } from './home/home.component';
import { HomecardComponent } from './homecard/homecard.component';

// Standalone components
import { LoginComponent } from './pages/auth/login/login.component';
import { RegisterComponent } from './pages/auth/register/register.component';
import { AdminDashboardComponent } from './pages/dashboard/admin-dashboard/admin-dashboard.component';
import { OwnerDashboardComponent } from './pages/dashboard/owner-dashboard/owner-dashboard.component';
import { RentComponent } from './rent/rent.component';

import { ModalModule } from 'ngx-bootstrap/modal';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    HomecardComponent,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    RouterModule,
    AppRoutingModule,
    ModalModule.forRoot(),
    LoginComponent,
    RegisterComponent,
    AdminDashboardComponent,
    OwnerDashboardComponent,
    RentComponent,
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}