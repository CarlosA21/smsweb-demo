import { Component, EventEmitter, Input, Output, HostListener } from '@angular/core';
import { AuthService } from '../services/Security/Auth.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  @Input() isMobile = false; // Indica si el dispositivo está en modo móvil
  @Output() toggle = new EventEmitter<boolean>();

  isClosed = false; // Estado del sidebar
  public username: string | null = localStorage.getItem('username');

  constructor(private authService: AuthService) {}

  @HostListener('window:resize', [])
  onResize() {
    this.checkScreenSize(); // Actualiza el estado en función del tamaño de la pantalla
  }

  checkScreenSize() {
    const wasMobile = this.isMobile; // Guarda el estado previo
    this.isMobile = window.innerWidth <= 768; // Define el modo móvil según el ancho

    // Solo cierra el sidebar si pasó de desktop a móvil
    if (this.isMobile && !wasMobile) {
      this.isClosed = true;
    }
  }

  toggleSidebar() {
    this.isClosed = !this.isClosed; // Cambia el estado
    this.toggle.emit(this.isClosed); // Emite el estado actualizado
  }

  logout() {
    this.authService.performLogout();
    localStorage.clear();
  }
}
