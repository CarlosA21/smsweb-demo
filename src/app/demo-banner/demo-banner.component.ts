import { Component, OnInit } from '@angular/core';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-demo-banner',
  template: `
    <div *ngIf="isDemo" class="demo-banner">
      <div class="demo-banner-content">
        <i class="fas fa-info-circle"></i>
        <span class="demo-text">
          <strong>MODO DEMO</strong> - Esta es una versión de demostración.
          <span class="demo-credentials">
            Usuario: <code>demo@usuario.com</code> / Contraseña: <code>demo123</code>
            | Admin: <code>admin@demo.com</code> / Contraseña: <code>admin123</code>
          </span>
        </span>
        <button class="demo-close" (click)="closeBanner()" title="Ocultar banner">
          <i class="fas fa-times"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .demo-banner {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 12px 20px;
      z-index: 9999;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
      animation: slideDown 0.3s ease-out;
    }

    @keyframes slideDown {
      from {
        transform: translateY(-100%);
      }
      to {
        transform: translateY(0);
      }
    }

    .demo-banner-content {
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 14px;
    }

    .demo-banner i.fa-info-circle {
      font-size: 20px;
      flex-shrink: 0;
    }

    .demo-text {
      flex: 1;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .demo-text strong {
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .demo-credentials {
      font-size: 13px;
      opacity: 0.95;
    }

    .demo-credentials code {
      background: rgba(255,255,255,0.2);
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      font-size: 12px;
      font-weight: 600;
    }

    .demo-close {
      background: rgba(255,255,255,0.2);
      border: none;
      color: white;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      flex-shrink: 0;
    }

    .demo-close:hover {
      background: rgba(255,255,255,0.3);
      transform: scale(1.1);
    }

    /* Responsive */
    @media (max-width: 768px) {
      .demo-banner-content {
        font-size: 12px;
        padding: 0 10px;
      }

      .demo-credentials {
        display: block;
        width: 100%;
        margin-top: 4px;
        font-size: 11px;
      }

      .demo-credentials code {
        font-size: 11px;
        padding: 1px 4px;
      }
    }

    /* Ajustar el contenido de la página cuando el banner está visible */
    :host {
      display: block;
    }
  `]
})
export class DemoBannerComponent implements OnInit {
  isDemo = false;
  private bannerClosed = false;

  ngOnInit(): void {
    this.isDemo = (environment as any).demo && !this.bannerClosed;
    
    // Añadir padding al body para compensar el banner
    if (this.isDemo) {
      document.body.style.paddingTop = '52px';
    }
  }

  closeBanner(): void {
    this.bannerClosed = true;
    this.isDemo = false;
    document.body.style.paddingTop = '0';
  }
}
