import { Component, OnInit, HostListener } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-admin-main-panel',
  templateUrl: './admin-main-panel.component.html',
  styleUrls: ['./admin-main-panel.component.scss'],
  animations: [
    trigger('fadeAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('300ms ease-in', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class AdminMainPanelComponent implements OnInit {
  isSidebarClosed = false;
  isMobileSidebarOpen = false;
  isMobileView = false;

  ngOnInit() {
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.checkScreenSize();
  }

  private checkScreenSize() {
    this.isMobileView = window.innerWidth <= 768;
  }

  onSidebarToggled(isClosed: boolean) {
    this.isSidebarClosed = isClosed;
  }

  onMobileSidebarToggled(isOpen: boolean) {
    console.log('Admin Panel - Mobile sidebar toggled:', isOpen);
    this.isMobileSidebarOpen = isOpen;
  }
}