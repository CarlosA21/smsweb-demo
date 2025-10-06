import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './Auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  // Rutas públicas que no requieren autenticación
  private readonly publicRoutes = [
    '/landing', 
    '/login', 
    '/register', 
    '/reset-password',
    '/'
  ];

  // Rutas que requieren rol específico
  private readonly adminRoutes = ['/adminDash'];

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const currentUrl = state.url;
    const isAuthenticated = this.authService.isAuthenticated();
    const userRole = this.getUserRole();

    // Permitir acceso a rutas públicas
    if (this.isPublicRoute(currentUrl)) {
      return true;
    }

    // Verificar autenticación
    if (!isAuthenticated) {
      this.router.navigate(['/login'], { 
        queryParams: { returnUrl: currentUrl } 
      });
      return false;
    }

    // Verificar permisos de administrador
    if (this.isAdminRoute(currentUrl) && !this.isAdminUser(userRole)) {

      this.router.navigate(['/dashboard/maindash']); // Redirigir a dashboard de usuario
      return false;
    }

    console.log('Auth guard passed, allowing access to:', currentUrl);
    return true;
  }

  private isPublicRoute(url: string): boolean {
    return this.publicRoutes.some(route => 
      url === route || url.startsWith(route + '?') || url.startsWith(route + '/')
    );
  }

  private isAdminRoute(url: string): boolean {
    return this.adminRoutes.some(route => 
      url.startsWith(route)
    );
  }

  private isAdminUser(userRole: string | null): boolean {
    if (!userRole) return false;
    const role = userRole.toUpperCase().trim();
    
    const adminRoles = ['ADMIN', 'ADMINISTRATOR', 'ROLE_ADMIN'];
    const isAdmin = adminRoles.includes(role);
    
    return isAdmin;
  }

  private getUserRole(): string | null {
    try {
      return localStorage.getItem('userRole');
    } catch (error) {
      return null;
    }
  }
}