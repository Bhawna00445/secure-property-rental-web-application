import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PropertyService {
  private apiUrl = 'http://localhost:8080/api/properties';

  constructor(private http: HttpClient) {}

  // Get all properties
  getProperties(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Get single property
  getProperty(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  // Add a property
  addProperty(property: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, property);
  }

  // Update a property
  updateProperty(id: string, property: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, property);
  }

  // Delete a property
  deleteProperty(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}