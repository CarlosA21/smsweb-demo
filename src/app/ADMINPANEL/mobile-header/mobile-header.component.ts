import { Component, Output, Input, EventEmitter } from '@angular/core';
import { AuthService } from '../../services/Security/Auth.service';

@Component({
  selector: 'app-mobile-header',
  templateUrl: './mobile-header.component.html',
  styleUrls: ['./mobile-header.component.scss']
})
export class MobileHeaderComponent {
  public username = localStorage.getItem('username') || 'Admin User';
  
  @Input() isMobileMenuOpen = false;
  @Output() sidebarToggled = new EventEmitter<boolean>();
  
  constructor(private authService: AuthService) { }
  
  toggleSidebar() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    console.log('Mobile Header - Toggling sidebar:', this.isMobileMenuOpen);
    this.sidebarToggled.emit(this.isMobileMenuOpen);
  }
  
  logout() {
    this.authService.performLogout();
    localStorage.clear();
  }
}