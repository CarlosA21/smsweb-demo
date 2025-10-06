import { Component, HostListener, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { trigger, transition, style, animate, state } from '@angular/animations';
import { AuthService } from '../services/Security/Auth.service';
import { UserStateService } from '../services/user-state.service';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-main-screen',
  templateUrl: './main-screen.component.html',
  styleUrls: ['./main-screen.component.scss'],
  animations: [
    trigger('slideContent', [
      state('collapsed', style({ 
        marginLeft: '80px',
        width: 'calc(100% - 80px)' 
      })),
      state('expanded', style({ 
        marginLeft: '250px',
        width: 'calc(100% - 250px)' 
      })),
      state('mobile', style({ 
        marginLeft: '0',
        width: '100%' 
      })),
      transition('* <=> *', [
        animate('300ms ease-in-out')
      ])
    ])
  ]
})
export class MainScreenComponent implements OnInit, OnDestroy, AfterViewInit {
  isSidebarClosed = true;
  isMobile = false;
  contentState = 'collapsed';
  currentPageTitle = 'Dashboard';
  username: string | null = null;

  private subscriptions = new Subscription();

  constructor(
    private router: Router,
    private authService: AuthService,
    private userStateService: UserStateService
  ) {
    this.checkScreenSize();
  }

  ngOnInit(): void {
    // Suscribirse al estado del usuario
    this.subscriptions.add(
      this.userStateService.userState$.subscribe(state => {
        this.username = state.username || localStorage.getItem('username') || 'User';
      })
    );

    // Suscribirse a los cambios de ruta para actualizar el título
    this.subscriptions.add(
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe(() => {
        this.updatePageTitle();
      })
    );

    this.updateContentState();
    this.updatePageTitle();

    // Debug: Check if elements are accessible after component initialization
    setTimeout(() => {
      this.checkElementsAccessibility();
    }, 1000);
  }

  private checkElementsAccessibility(): void {
    const sidebarToggle = document.querySelector('.sidebar-toggle-btn');
    const userDropdown = document.querySelector('#userDropdown');
    
    if (!sidebarToggle) {
      console.warn('Sidebar toggle button NOT found');
    }
    
    if (!userDropdown) {
      console.warn('User dropdown button NOT found');
    }
  }

  ngAfterViewInit(): void {
    // Asegurar que los eventos están correctamente enlazados después de que la vista se inicialice
    setTimeout(() => {
      // Forzar la re-renderización de dropdowns de Bootstrap
      this.reinitializeBootstrap();
    }, 100);
  }

  private reinitializeBootstrap(): void {
    // Verificar si hay elementos de dropdown y sidebar que necesiten inicialización
    const dropdownElements = document.querySelectorAll('[data-bs-toggle="dropdown"]');
    const offcanvasElements = document.querySelectorAll('[data-bs-toggle="offcanvas"]');
    
    // Si hay elementos de dropdown o offcanvas, asegurar que estén inicializados
    if (dropdownElements.length > 0 || offcanvasElements.length > 0) {
      // Pequeño delay para asegurar que el DOM esté completamente renderizado
      setTimeout(() => {
        // Elements are initialized by Bootstrap automatically
      }, 50);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  @HostListener('window:resize', [])
  onResize(): void {
    this.checkScreenSize();
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKey(event: KeyboardEvent): void {
    if (this.isMobile && !this.isSidebarClosed) {
      this.closeSidebar();
    }
  }

  checkScreenSize(): void {
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth <= 768;
    
    // Auto-close sidebar when switching to mobile
    if (this.isMobile && !wasMobile) {
      this.isSidebarClosed = true;
    }
    // Auto-expand sidebar when switching to desktop
    else if (!this.isMobile && wasMobile) {
      this.isSidebarClosed = false;
    }
    
    this.updateContentState();
  }

  toggleSidebar(): void {
    this.isSidebarClosed = !this.isSidebarClosed;
    this.updateContentState();
  }

  closeSidebar(): void {
    this.isSidebarClosed = true;
    this.updateContentState();
  }

  private updateContentState(): void {
    if (this.isMobile) {
      this.contentState = 'mobile';
    } else {
      this.contentState = this.isSidebarClosed ? 'collapsed' : 'expanded';
    }
  }

  getCurrentPageTitle(): string {
    return this.currentPageTitle;
  }

  private updatePageTitle(): void {
    const route = this.router.url;
    const titleMap: { [key: string]: string } = {
      '/dashboard/maindash': 'Home',
      '/contacts': 'Contacts',
      '/sms': 'Send SMS',
      '/scheduled-messages': 'Scheduled Messages',
      '/credits': 'Credits',
      '/reports': 'Reports',
      '/profile': 'Profile'
    };

    this.currentPageTitle = titleMap[route] || 'Dashboard';
  }

  logout(): void {
    this.authService.performLogout();
  }

  // Método auxiliar para debugging de eventos
  onElementClick(event: Event, elementType: string): void {
    event.stopPropagation();
  }

  // HostListener para capturar todos los clics y debuggear
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    // Document click handler for debugging
  }
}
