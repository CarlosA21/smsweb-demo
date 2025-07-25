import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';



import { AuthService } from './Auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const publicRoutes = ['/landing', '/login', '/register'];

    if (this.authService.isAuthenticated()) {
      return true; // User is logged in, allow access
    } else if (publicRoutes.includes(state.url)) {
      return true; // Allow access to public routes
    } else {
      this.router.navigate(['/login']); // Redirect unauthenticated users to login
      return false;
    }
  }
}