import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../Security/Auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.getToken();

    // Lista de rutas que NO requieren token (rutas públicas)
    const publicRoutes = [
      '/auth/login',
      '/auth/register', 
      '/auth/google',
      '/auth/verify-2fa',
      '/auth/request-password-reset',
      '/auth/reset-password'
    ];

    // Verificar si es una ruta pública
    const isPublicRoute = publicRoutes.some(route => req.url.includes(route));

    // Clonar la solicitud y agregar headers solo si NO es ruta pública y hay token
    if (!isPublicRoute && token) {
      // Si la request tiene un body de tipo FormData, NO establecer Content-Type
      // para que el navegador lo configure automáticamente con el boundary correcto
      if (req.body instanceof FormData) {
        req = req.clone({
          setHeaders: {
            'Authorization': `Bearer ${token}`
          }
        });
      } else {
        req = req.clone({
          setHeaders: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': req.headers.get('Content-Type') || 'application/json'
          }
        });
      }
      console.log('Authorization header added:', `Bearer ${token.substring(0, 20)}...`);
    } else if (isPublicRoute) {
      console.log('Public route detected, NOT adding Authorization header');
    } else {
      console.warn('No token available for request to:', req.url);
    }

    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        // Manejar errores de autenticación
        if (error.status === 401) {
          console.error('=== 401 UNAUTHORIZED ERROR ===');
          console.error('Request URL:', error.url);
          console.error('Error message:', error.message);
          console.error('Error details:', error.error);
          console.error('Current token:', token ? token.substring(0, 20) + '...' : 'No token');
          console.error('Token from localStorage:', localStorage.getItem('jwt') ? localStorage.getItem('jwt')?.substring(0, 20) + '...' : 'No token');
          
          // NO DESLOGUEAR AUTOMÁTICAMENTE - solo mostrar error
          console.warn('Unauthorized access detected but NOT forcing logout');
          
          // Solo desloguear si es un error de login específico, no para todas las 401
          // this.authService.performLogout();
          // this.router.navigate(['/login'], {
          //   queryParams: { message: 'Su sesión ha expirado. Por favor, inicie sesión nuevamente.' }
          // });
        } else if (error.status === 403) {
          console.warn('Forbidden access - insufficient privileges');
          
          const userRole = localStorage.getItem('userRole');
          const roleNormalized = userRole?.toUpperCase().trim();
          const isAdmin = roleNormalized === 'ADMIN' || 
                         roleNormalized === 'ADMINISTRATOR' || 
                         roleNormalized === 'ROLE_ADMIN';
          
          if (userRole && isAdmin) {
            // Si es admin pero aún recibe 403, podría ser un problema del backend
            console.error('Admin user received 403 error - this may be a backend permission issue');
            // No redirigir, solo mostrar el error
          } else {
            this.router.navigate(['/dashboard/maindash']);
          }
        }

        return throwError(() => error);
      })
    );
  }
}
