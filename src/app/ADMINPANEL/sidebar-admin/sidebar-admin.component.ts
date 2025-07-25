import { Component, EventEmitter, Output } from '@angular/core';
import { AuthService } from '../../services/Security/Auth.service';

@Component({
  selector: 'app-sidebar-admin',
  templateUrl: './sidebar-admin.component.html',
  styleUrls: ['./sidebar-admin.component.scss']
})
export class SidebarAdminComponent {
  isClosed = false;
  
    public username = localStorage.getItem('username');
  
    @Output() toggle = new EventEmitter<boolean>();
  
    constructor(private authService: AuthService) { }
  
    toggleSidebar() {
      this.isClosed = !this.isClosed;
      this.toggle.emit(this.isClosed);
    }
  
  
    logout() {
      this.authService.performLogout();
      localStorage.clear();
    }

}
