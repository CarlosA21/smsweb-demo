import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoginResponse } from '../../interface/LoginResponse.interface';
import { Router } from '@angular/router'; // Import Router
import { RegisterRequest } from '../../interface/RegisterRequest.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth'; // URL del backend

  constructor(private http: HttpClient, private router: Router) {} // Inject Router

  login(email: string, password: string): Observable<any> {

    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { email, password };

    return this.http.post<any>(`${this.apiUrl}/login`, body, { headers });
  }
  verify2fa(email: string, code: number): Observable<any> {
    const params = new HttpParams()
        .set('email', email)
        .set('code', code.toString()); // Convert the number to a string

    return this.http.post(`${this.apiUrl}/verify-2fa`, null, { params });
  }

  googleLogin(idToken: string): Observable<LoginResponse> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify({ idToken });

    return this.http.post<LoginResponse>(`${this.apiUrl}/google`, body, { headers }).pipe(
      tap(response => {
        if (response.token) {
          localStorage.setItem('jwt', response.token); // Store JWT token
          localStorage.setItem('username', response.username); // Store username
          localStorage.setItem('userId', response.userId.toString()); // Store userId
          this.router.navigate(['/maindash']); // Redirect to dashboard after successful login
        }
      })
    );
  }

  register(registerRequest: RegisterRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/register`, registerRequest).pipe(
      tap(response => {
        if (response.token) {
          localStorage.setItem('jwt', response.token);
          this.router.navigate(['/maindash']); // Redirect on successful registration
        }
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem('jwt');
  }

  isAuthenticated(): boolean {
    return !!this.getToken(); // Returns true if a token exists
  }

  logout(): Observable<any> {
    return this.http.get(`${this.apiUrl}/logout`).pipe(
      tap(() => {
        localStorage.removeItem('jwt');
        this.router.navigate(['/login']);
      })
    );
  }

  performLogout(): void {
    this.logout().subscribe({
      next: (response) => {
        console.log('Logout successful', response);
      },
      error: (error) => {
        console.error('Logout failed', error);
      }
    });
  }
}