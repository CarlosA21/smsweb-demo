import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { LoginResponse } from '../../interface/LoginResponse.interface';
import { Router } from '@angular/router'; // Import Router
import { RegisterRequest } from '../../interface/RegisterRequest.interface';
import { UserStateService } from '../user-state.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`; // URL del backend desde environment

  constructor(
    private http: HttpClient, 
    private router: Router,
    private userStateService: UserStateService
  ) {} // Inject Router and UserStateService

  login(email: string, password: string): Observable<any> {

    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { email, password };

    return this.http.post<any>(`${this.apiUrl}/login`, body, { headers }).pipe(
      tap(response => {
        if (response && response.token) {
          // Store basic user data
          localStorage.setItem('jwt', response.token);
          localStorage.setItem('username', response.username || '');
          localStorage.setItem('userId', response.userId?.toString() || '');
          localStorage.setItem('userRole', (response.role || 'USER').toUpperCase().trim());
          
          // Handle accountValidated field that contains the validation status
          if (response.accountValidated) {
            // If accountValidated is a string (PENDING, APPROVED, REJECTED), use it as validationStatus
            if (typeof response.accountValidated === 'string') {
              localStorage.setItem('validationStatus', response.accountValidated);
              localStorage.setItem('accountValidated', (response.accountValidated === 'APPROVED').toString());
            } else if (typeof response.accountValidated === 'boolean') {
              // Legacy boolean handling
              localStorage.setItem('accountValidated', response.accountValidated.toString());
              localStorage.setItem('validationStatus', response.accountValidated ? 'APPROVED' : 'PENDING');
            }
          }
          
          // Store validation status if present as separate field
          if (response.validationStatus) {
            localStorage.setItem('validationStatus', response.validationStatus);
          }
          
          // Update user state service
          this.userStateService.setUserState({
            userId: response.userId?.toString() || '',
            username: response.username || '',
            userRole: (response.role || 'USER').toUpperCase().trim()
          });
        }
      }),
      catchError(err => {
        console.error('AuthService.login - error:', err);
        return throwError(() => err);
      })
    );
  }
  verify2fa(email: string, code: number): Observable<any> {
    const params = new HttpParams()
        .set('email', email)
        .set('code', code.toString()); // Convert the number to a string

    return this.http.post(`${this.apiUrl}/verify-2fa`, null, { params }).pipe(
      tap(response => {
        // If the response contains user data with token, store it
        if (response && typeof response === 'object' && (response as any).token) {
          const loginResponse = response as any;
          localStorage.setItem('jwt', loginResponse.token);
          localStorage.setItem('userId', loginResponse.userId?.toString() || '');
          localStorage.setItem('username', loginResponse.username || '');
          localStorage.setItem('userRole', (loginResponse.role || 'USER').toUpperCase().trim());
          
          // Handle accountValidated field that contains the validation status
          if (loginResponse.accountValidated) {
            if (typeof loginResponse.accountValidated === 'string') {
              localStorage.setItem('validationStatus', loginResponse.accountValidated);
              localStorage.setItem('accountValidated', (loginResponse.accountValidated === 'APPROVED').toString());
            } else if (typeof loginResponse.accountValidated === 'boolean') {
              localStorage.setItem('accountValidated', loginResponse.accountValidated.toString());
              localStorage.setItem('validationStatus', loginResponse.accountValidated ? 'APPROVED' : 'PENDING');
            }
          }
          
          // Store validation status if present as separate field
          if (loginResponse.validationStatus) {
            localStorage.setItem('validationStatus', loginResponse.validationStatus);
          }
          
          // Update user state
          this.userStateService.setUserState({
            userId: loginResponse.userId?.toString() || '',
            username: loginResponse.username || '',
            userRole: (loginResponse.role || 'USER').toUpperCase().trim()
          });
        }
      })
    );
  }

  sendResetPasswordRequest(email: string): Observable<any> {
    const params = new HttpParams().set('email', email);
    return this.http.post(`${this.apiUrl}/request-password-reset`, null, { params });
  }

  // Método para resetear la contraseña con token
  resetPassword(token: string, newPassword: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { token, newPassword };
    
    return this.http.post(`${this.apiUrl}/reset-password`, body, { headers }).pipe(
      tap(response => {
        // Redirigir al login después del reset exitoso
        this.router.navigate(['/login'], {
          queryParams: { message: 'Password reset successfully' }
        });
      })
    );
  }

  googleLogin(idToken: string): Observable<LoginResponse> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  // Use the previous body format that worked: a JSON string containing { idToken }
  // (some backends expect this exact shape/serialization)
  const body = JSON.stringify({ idToken });

    // Log a truncated token for debugging in the browser console (avoid full token exposure in logs)
    try {
      console.debug('AuthService.googleLogin - sending Google ID token to backend (truncated):', idToken ? idToken.slice(0, 20) + '...' : idToken);
    } catch (e) {
      // ignore logging errors
    }

    return this.http.post<LoginResponse>(`${this.apiUrl}/google`, body, { headers }).pipe(
      tap(response => {
        if (response.token) {
          localStorage.setItem('jwt', response.token); // Store JWT token
          localStorage.setItem('username', response.username); // Store username
          localStorage.setItem('userId', response.userId.toString()); // Store userId
          localStorage.setItem('userRole', (response.role || 'USER').toUpperCase().trim()); // Store user role
          
          // Handle accountValidated field that contains the validation status
          if (response.accountValidated) {
            if (typeof response.accountValidated === 'string') {
              localStorage.setItem('validationStatus', response.accountValidated);
              localStorage.setItem('accountValidated', (response.accountValidated === 'APPROVED').toString());
            } else if (typeof response.accountValidated === 'boolean') {
              localStorage.setItem('accountValidated', response.accountValidated.toString());
              localStorage.setItem('validationStatus', response.accountValidated ? 'APPROVED' : 'PENDING');
            }
          }
          
          // Store validation status if present as separate field
          if (response.validationStatus) {
            localStorage.setItem('validationStatus', response.validationStatus);
          }
          
          // Actualizar estado del usuario
          this.userStateService.setUserState({
            userId: response.userId.toString(),
            username: response.username,
            userRole: (response.role || 'USER').toUpperCase().trim()
          });
          
          // Navigation is handled by login component to avoid conflicts
          // Redirect based on user role
          // if (response.role === 'ROLE_ADMIN' || response.role === 'ADMIN' || response.role === 'admin') {
          //   this.router.navigate(['/adminDash']);
          // } else {
          //   this.router.navigate(['/dashboard/maindash']);
          // }
        }
      })
      ,
      catchError(err => {
        // Log completo del error para depuración (incluye body si viene)
        try {
          console.error('AuthService.googleLogin - backend error status:', err?.status, 'body:', err?.error);
        } catch (e) {
          console.error('AuthService.googleLogin - error logging failed', e);
        }
        return throwError(() => err);
      })
    );
  }

  register(registerRequest: RegisterRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/register`, registerRequest).pipe(
      tap(response => {
        if (response.token) {
          localStorage.setItem('jwt', response.token);
          localStorage.setItem('userId', response.userId.toString());
          localStorage.setItem('username', response.username);
          localStorage.setItem('userRole', (response.role || 'USER').toUpperCase().trim());
          
          // Handle accountValidated field that contains the validation status
          if (response.accountValidated) {
            if (typeof response.accountValidated === 'string') {
              localStorage.setItem('validationStatus', response.accountValidated);
              localStorage.setItem('accountValidated', (response.accountValidated === 'APPROVED').toString());
            } else if (typeof response.accountValidated === 'boolean') {
              localStorage.setItem('accountValidated', response.accountValidated.toString());
              localStorage.setItem('validationStatus', response.accountValidated ? 'APPROVED' : 'PENDING');
            }
          }
          
          // Store validation status if present as separate field
          if (response.validationStatus) {
            localStorage.setItem('validationStatus', response.validationStatus);
          }
          
          // Actualizar estado del usuario
          this.userStateService.setUserState({
            userId: response.userId.toString(),
            username: response.username,
            userRole: (response.role || 'USER').toUpperCase().trim()
          });
          
          // Navigation is handled by respective components to avoid conflicts
          // Redirect based on user role
          // if (response.role === 'ROLE_ADMIN' || response.role === 'ADMIN' || response.role === 'admin') {
          //   this.router.navigate(['/adminDash']);
          // } else {
          //   this.router.navigate(['/dashboard/maindash']);
          // }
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
        this.clearUserData();
        this.userStateService.clearUserState(); // Limpiar estado del usuario
        this.router.navigate(['/login']);
      })
    );
  }

  performLogout(): void {
    this.logout().subscribe({
      next: (response) => {
        // Logout successful
      },
      error: (error) => {
        // Aún así limpiar datos locales si el servidor falla
        this.clearUserData();
        this.userStateService.clearUserState(); // Limpiar estado del usuario
        this.router.navigate(['/login']);
      }
    });
  }

  /**
   * Limpia todos los datos del usuario de localStorage de forma segura
   */
  private clearUserData(): void {
    try {
      const userDataKeys = [
        'jwt',
        'userId', 
        'username',
        'userRole',
        'accountValidated',
        'validationStatus',
        'rememberMe',
        'lastLogin'
      ];

      userDataKeys.forEach(key => {
        try {
          localStorage.removeItem(key);
        } catch (error) {
          console.warn(`Failed to remove ${key} from localStorage:`, error);
        }
      });
      
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  }
}