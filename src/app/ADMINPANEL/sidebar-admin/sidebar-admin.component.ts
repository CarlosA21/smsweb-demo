import { Component, EventEmitter, Output, Input, HostListener, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { AuthService } from '../../services/Security/Auth.service';

@Component({
  selector: 'app-sidebar-admin',
  templateUrl: './sidebar-admin.component.html',
  styleUrls: ['./sidebar-admin.component.scss']
})
export class SidebarAdminComponent implements OnInit, OnChanges {
  isClosed = false;
  isMobileOpen = false;
  isMobile = false;
  
  public username = localStorage.getItem('username') || 'Admin User';
  
  @Input() mobileMenuOpen: boolean = false;
  @Output() sidebarToggled = new EventEmitter<boolean>();
  @Output() mobileMenuToggled = new EventEmitter<boolean>();
  
  constructor(private authService: AuthService) { }
  
  ngOnInit() {
    this.checkScreenSize();
  }
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes['mobileMenuOpen']) {
      console.log('Sidebar - Mobile menu state changed:', this.mobileMenuOpen);
      this.isMobileOpen = this.mobileMenuOpen;
      if (this.isMobileOpen) {
        document.body.classList.add('sidebar-open');
      } else {
        this.removeMobileBodyClass();
      }
    }
  }
  
  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.checkScreenSize();
  }
  
  private checkScreenSize() {
    this.isMobile = window.innerWidth <= 768;
    if (!this.isMobile && this.isMobileOpen) {
      this.isMobileOpen = false;
      this.removeMobileBodyClass();
    }
  }
  
  toggleSidebar() {
    if (this.isMobile) {
      this.isMobileOpen = !this.isMobileOpen;
      this.mobileMenuToggled.emit(this.isMobileOpen);
      
      if (this.isMobileOpen) {
        document.body.classList.add('sidebar-open');
      } else {
        this.removeMobileBodyClass();
      }
    } else {
      this.isClosed = !this.isClosed;
      this.sidebarToggled.emit(this.isClosed);
    }
  }
  
  private removeMobileBodyClass() {
    document.body.classList.remove('sidebar-open');
  }
  
  closeMobileSidebar() {
    if (this.isMobile && this.isMobileOpen) {
      this.isMobileOpen = false;
      this.mobileMenuToggled.emit(false);
      this.removeMobileBodyClass();
    }
  }
  
  logout() {
    this.authService.performLogout();
    localStorage.clear();
  }
}
