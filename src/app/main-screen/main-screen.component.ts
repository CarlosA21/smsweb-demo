import { Component, HostListener } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-main-screen',
  templateUrl: './main-screen.component.html',
  styleUrls: ['./main-screen.component.scss'],
  animations: [
    trigger('fadeAnimation', [
      transition('* <=> *', [
        style({ opacity: 0 }),
        animate('500ms', style({ opacity: 1 }))
      ])
    ])
  ]
})
export class MainScreenComponent {
  isSidebarClosed = true; // Inicia cerrado
  isMobile = false; // Determina si está en modo móvil

  constructor() {
    this.checkScreenSize();
  }

  @HostListener('window:resize', [])
  onResize() {
    this.checkScreenSize();
  }

  checkScreenSize() {
    this.isMobile = window.innerWidth <= 768; // Modo móvil si ancho <= 768px
    if (this.isMobile) {
      this.isSidebarClosed = true; // Por defecto cerrado en móvil
    }
  }

  toggleSidebar() {
    this.isSidebarClosed = !this.isSidebarClosed; // Alterna el estado
  }
}
