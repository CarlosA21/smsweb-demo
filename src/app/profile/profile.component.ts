import { Component } from '@angular/core';
import { ProfilesService } from '../services/Logic/Profile/profiles.service';
import { BillingAddress } from '../interface/BillingAddress.interface';
import { BillingService } from '../services/Logic/Billing/billing.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent {
  // Variables para almacenar la información de facturación
  userId = localStorage.getItem('userId') || '';
  billingAddress: BillingAddress[] = [];
  email = localStorage.getItem('username') || '';
  mfaMessage: string = '';
  mfaSuccess: boolean = false;
  qrCodeImage: string = ''; // Variable para almacenar la URL de la imagen QR
  isLoading: boolean = false; // Variable para controlar el estado de carga
showModal: any;

  constructor(private profiles: ProfilesService, private billing: BillingService) { }

  ngOnInit() {
    this.loadBillingInfo();
  }

  loadBillingInfo() {
    this.billing.findBillingAddressByUser(Number(this.userId)).subscribe(
      (data: BillingAddress | null) => {
        this.billingAddress = data ? [data] : [];
      },
      (error: any) => {
        console.error('Error loading billing information:', error);
      }
    );
  }

  enable2fa() {
    if (!this.email) {
      this.mfaMessage = 'Email is required to enable 2FA.';
      this.mfaSuccess = false;
      return;
    }

    this.isLoading = true; // Inicia la animación de carga

    this.profiles.enable2fa(this.email).subscribe({
      next: (data: Blob) => {
        const objectURL = URL.createObjectURL(data); // Convierte el blob en una URL
        this.qrCodeImage = objectURL; // Asigna la URL a la variable para mostrarla en el modal
        this.mfaMessage = 'Scan the QR code to enable 2FA.';
        this.mfaSuccess = true;
        this.openModal(); // Abre el modal para mostrar la imagen QR
      },
      error: (error: any) => {
        console.error(error);
        this.mfaMessage = 'Failed to enable 2FA. Please try again.';
        this.mfaSuccess = false;
      },
      complete: () => {
        this.isLoading = false; // Detiene la animación de carga
      }
    });
  }

  openModal() {
    const modal = document.getElementById('qrCodeModal');
    if (modal) {
      modal.style.display = 'block'; // Asegúrate de que el modal sea visible
      modal.classList.add('show'); // Agrega una clase para estilos adicionales si es necesario
    }
  }

  closeModal() {
    const modal = document.getElementById('qrCodeModal');
    if (modal) {
      modal.style.display = 'none'; // Oculta el modal
      modal.classList.remove('show'); // Elimina la clase de estilos adicionales
    }
  }
}

