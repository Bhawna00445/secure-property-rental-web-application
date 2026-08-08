import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Home } from '../interface/home';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ModelserviceService {

  url: string = "http://localhost:8080/api/properties"; // ← changed this

  constructor(private http: HttpClient) { }

  getAllModel(): Observable<Home[]> {
    return this.http.get<Home[]>(this.url);
  }

  addModel(model: Home): Observable<Home> {
    return this.http.post<Home>(this.url, model);
  }

  getModel(id: string): Observable<Home> {  // ← changed id type to string
    return this.http.get<Home>(`${this.url}/${id}`);
  }

  deleteModel(id: string) {  // ← changed id type to string
    return this.http.delete(`${this.url}/${id}`);
  }

  updateModel(id: string, model: Home): Observable<Home> {  // ← fixed this
    return this.http.put<Home>(`${this.url}/${id}`, model);
  }
}