import { Component, ElementRef, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { HorisenSmsService } from '../services/Logic/Sms/horisen-sms.service';
import { ContactResponse } from '../interface/contacts.interface';
import { ContactsService } from '../services/Logic/Contacts/contacts.service';
import { PaymentService } from '../services/Logic/Payment/payment.service';
import { ToastrService } from 'ngx-toastr';
import { Modal } from 'bootstrap';  // Import Bootstrap for modal functionality
import { ScheduledMessagesService } from '../services/Logic/Sms/scheduled-messages.service';
import { UserStateService } from '../services/user-state.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sms',
  templateUrl: './sms.component.html',
  styleUrls: ['./sms.component.scss'],
  
})
export class SmsComponent implements OnInit, OnDestroy {
  insertNameVariable(): void {
    // Insertar {nombre} en la posición actual del cursor del textarea
    const textarea: HTMLTextAreaElement | null = document.getElementById('message') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const value = this.messageValue || '';
      this.messageValue = value.substring(0, start) + '{nombre}' + value.substring(end);
      setTimeout(() => {
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = start + '{nombre}'.length;
      }, 0);
    } else {
      // Si no se encuentra el textarea, simplemente agrega al final
      this.messageValue = (this.messageValue || '') + '{nombre}';
    }
  }
  // Devuelve el nombre y número del contacto seleccionado
  getContactDisplay(num: string): string {
    const contact = this.contacts.find(c => c.phone_number === num);
    return contact ? `${contact.name} (${num})` : num;
  }

  // Elimina un contacto individualmente de la selección
  removeContact(phone: string): void {
    this.phoneNumbers = this.phoneNumbers.filter(n => n !== phone);
    this.updateCostEstimate();
    this.updatePhoneNumbersDisplay();
  }

  private modalInstance: any;
  private modalInstanceGroup: any;
  private userStateSubscription: Subscription = new Subscription();
  
  private userId: number | null = null;
  private isDataLoaded = false; // Flag para evitar cargas duplicadas
  isSidebarOpen = true;
  phoneNumbers: string[] = [];
  costEstimate = 0.00;
  costPerNumber = 1;
  contacts: ContactResponse[] = [];
  creditBalance = 0;
  isSendButtonDisabled = false;
  scheduleDate: string = '';
  scheduleTime: string = '';
  searchQuery: string = '';
  phoneNumbersDisplay: string = ''; // Propiedad para mostrar los contactos seleccionados
  messageValue: string = '';

  // Pagination properties for contacts modal
  contactsCurrentPage: number = 1;
  contactsPageSize: number = 10;

  constructor(
  private smsService: HorisenSmsService,
  private contactsService: ContactsService,
  private paymentService: PaymentService,
  private toastr: ToastrService,
  private scheduledMessagesService: ScheduledMessagesService,
  private userStateService: UserStateService
  ) { }

  ngOnInit(): void {
    // Suscribirse al estado del usuario
    this.userStateSubscription = this.userStateService.userState$.subscribe(state => {
      const previousUserId = this.userId;
      this.userId = state.userId ? parseInt(state.userId) : null;
      this.creditBalance = state.creditBalance;
      
      // Actualizar estado del botón cuando cambie el balance
      this.updateSendButtonState();
      
      // Solo cargar datos cuando:
      // 1. Es la primera vez (no había userId antes)
      // 2. El userId cambió (cambio de usuario)
      // 3. Los datos no han sido cargados todavía
      if (this.userId && (!this.isDataLoaded || previousUserId !== this.userId)) {
        this.loadContacts();
        this.loadCredits();
        this.isDataLoaded = true;
      }
      
      // Si no hay userId, resetear el flag
      if (!this.userId) {
        this.isDataLoaded = false;
        this.contacts = [];
        this.creditBalance = 0;
        this.phoneNumbers = [];
        this.updateCostEstimate();
        this.updatePhoneNumbersDisplay();
      }
    });

    const modalElement = document.getElementById('selectContactModal');
    const modalElementGroup = document.getElementById('scheduleMessageModal');

    if (modalElement) {
      this.modalInstance = new Modal(modalElement);
    }
    if (modalElementGroup) {
      this.modalInstanceGroup = new Modal(modalElementGroup);
    }
  }

  ngOnDestroy(): void {
    // Limpiar suscripciones
    this.userStateSubscription.unsubscribe();
  }

  
  loadCredits() {
    this.paymentService.getCreditBalance().subscribe(
      (credits) => {
        // El PaymentService ya actualiza el estado del usuario
        // Solo necesitamos actualizar el botón de envío
        this.updateSendButtonState();
      },
      (error) => {
        console.error('Error fetching credits:', error);
        this.toastr.error('Error al cargar el balance de créditos', 'Error ❌', {
          timeOut: 3000,
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true,
          toastClass: 'error-toast',
          titleClass: 'error-toast-title',
          messageClass: 'error-toast-message',
        });
      }
    );
  }

  openModal() {
     if (this.modalInstance) {
      this.modalInstance.show();
       // Load groups when opening the modal
    }
  }

  closeModal() {
    if (this.modalInstance) {
      this.modalInstance.hide();
    }
  }

  openScheduleModal() {
    if (this.modalInstanceGroup) {
      this.modalInstanceGroup.show();
    }
  }

  closeScheduleModal() {
    if (this.modalInstanceGroup) {
      this.modalInstanceGroup.hide();
    }
  }

  loadContacts() {
    if (!this.userId) {
      console.error('User ID is null');
      return;
    }
    
    this.contactsService.getContactsByUser(this.userId.toString()).subscribe(
      (contacts) => {
        this.contacts = contacts;
      },
      (error) => {
        console.error('Error fetching contacts:', error);
      }
    );
  }

  togglePhoneNumber(event: any, number: string): void {
    if (event.target.checked) {
      if (!this.phoneNumbers.includes(number)) {
        this.phoneNumbers = [...this.phoneNumbers, number];
      }
    } else {
      this.phoneNumbers = this.phoneNumbers.filter(n => n !== number);
    }
    this.updateCostEstimate();
    this.updatePhoneNumbersDisplay(); // Actualiza el campo "To:"
  }

  onMessageInput(event: any) {
    this.messageValue = event.target.value; // Update the message variable
  }

  updateCostEstimate() {
    this.costEstimate = this.phoneNumbers.length * this.costPerNumber;
  }

  updateSendButtonState() {
    this.isSendButtonDisabled = this.costEstimate > this.creditBalance;
  }

  sendMessage(): void {
    if (this.isSendButtonDisabled) {
      this.toastr.error('Insufficient credits to send the message.', 'Error ❌', {
        timeOut: 3000,
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true,
        toastClass: 'error-toast',
        titleClass: 'error-toast-title',
        messageClass: 'error-toast-message',
      });
      return;
    }

    if (!this.userId) {
      this.toastr.error('User not identified.', 'Error ❌', {
        timeOut: 3000,
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true,
        toastClass: 'error-toast',
        titleClass: 'error-toast-title',
        messageClass: 'error-toast-message',
      });
      return;
    }

    // Limpiar números de teléfono antes de enviar
    const cleanedPhoneNumbers = this.cleanPhoneNumbers(this.phoneNumbers);
    const receiver = cleanedPhoneNumbers.join(','); // Join selected phone numbers into a single string
    const creditValue = this.costEstimate;
    
    this.smsService.sendSms(receiver, this.messageValue, this.userId, creditValue).subscribe(
      () => {
        this.toastr.success('Message was sent for reviewing, we will send a notification once it is approved.', 'Success 🎉', {
          timeOut: 7000,
          progressBar: true,
          progressAnimation: 'increasing',
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true,
          toastClass: 'modern-toast',
          titleClass: 'modern-toast-title',
          messageClass: 'modern-toast-message',
        });
      },
    );
  }
        // Deduct credits after successfully sending the message
/*this.paymentService.deductCredits(this.costEstimate, this.userId || undefined).subscribe(
          () => {
            // No actualizar creditBalance directamente
            // El PaymentService ya actualiza el estado del usuario
            console.log('Credits deducted successfully');
          },
          (error) => {
            console.error('Error deducting credits:', error);
            this.toastr.error('Error al deducir créditos', 'Error ❌', {
              timeOut: 3000,
              progressBar: true,
              progressAnimation: 'decreasing',
              positionClass: 'toast-top-right',
              closeButton: true,
              enableHtml: true,
              toastClass: 'error-toast',
              titleClass: 'error-toast-title',
              messageClass: 'error-toast-message',
            });
          }
        );
      },*/
      /*(error) => {
        console.error('Error sending message:', error);
        this.toastr.error('Failed to send the message.', 'Error ❌', {
          timeOut: 3000,
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true,
          toastClass: 'error-toast',
          titleClass: 'error-toast-title',
          messageClass: 'error-toast-message',
        });
      }
    );
  }*/

  scheduleMessage() {
    const scheduleDateTime = new Date(`${this.scheduleDate}T${this.scheduleTime}`);
    if (scheduleDateTime > new Date()) {
      let successCount = 0;
      let errorCount = 0;
      
      // Limpiar números de teléfono antes de programar
      const cleanedPhoneNumbers = this.cleanPhoneNumbers(this.phoneNumbers);
      
      cleanedPhoneNumbers.forEach(phone => {
        const contact = this.contacts.find(c => this.cleanSinglePhoneNumber(c.phone_number) === phone);
        let personalizedMessage = this.messageValue;
        if (contact && contact.name) {
          personalizedMessage = personalizedMessage.replace(/{nombre}/gi, contact.name);
        }
        const scheduledMessage = {
          id: 0,
          message: personalizedMessage,
          phone_numbers: phone,
          scheduledTime: this.scheduleTime,
          scheduledDate: scheduleDateTime,
          creditValue: this.costPerNumber,
          isSent: false,
          status: 'pending',
          userId: this.userId || 0
        };
        this.scheduledMessagesService.create(scheduledMessage).subscribe(
          () => {
            successCount++;
            if (successCount + errorCount === cleanedPhoneNumbers.length) {
              this.toastr.success('Messages scheduled successfully!', 'Success 🎉', {
                timeOut: 3000,
                progressBar: true,
                progressAnimation: 'increasing'
              });
              this.closeScheduleModal();
            }
          },
          (error) => {
            errorCount++;
            console.error('Error scheduling message for', phone, error);
            if (successCount + errorCount === cleanedPhoneNumbers.length) {
              this.toastr.error('Some messages could not be scheduled.', 'Error ❌', {
                timeOut: 3000,
                progressBar: true,
                progressAnimation: 'increasing',
                toastClass: 'ngx-toastr toast-error'
              });
              this.closeScheduleModal();
            }
          }
        );
      });
    } else {
      this.toastr.error('The date and time must be in the future.', 'Error ❌', {
        timeOut: 3000,
        progressBar: true,
        progressAnimation: 'increasing',
        toastClass: 'ngx-toastr toast-error'
      });
    }
  }

  filteredContacts(): any[] {
    if (!this.searchQuery) {
      return this.contacts;
    }
    const query = this.searchQuery.toLowerCase();
    return this.contacts.filter(
      (contact) =>
        contact.name.toLowerCase().includes(query) ||
        contact.phone_number.includes(query) ||
        (contact.group && contact.group.toLowerCase().includes(query))
    );
  }

  onSearchChange() {
    // Reset to first page when search changes
    this.contactsCurrentPage = 1;
  }
  
  onPageSizeChange() {
    // Reset to first page when page size changes
    this.contactsCurrentPage = 1;
  }
  
  getPaginatedContacts() {
    const filtered = this.filteredContacts();
    const startIndex = (this.contactsCurrentPage - 1) * this.contactsPageSize;
    const endIndex = startIndex + this.contactsPageSize;
    return filtered.slice(startIndex, endIndex);
  }
  
  getContactsTotalPages(): number {
    return Math.ceil(this.filteredContacts().length / this.contactsPageSize);
  }
  
  getContactsStartIndex(): number {
    return (this.contactsCurrentPage - 1) * this.contactsPageSize;
  }
  
  getContactsEndIndex(): number {
    const endIndex = this.contactsCurrentPage * this.contactsPageSize;
    return Math.min(endIndex, this.filteredContacts().length);
  }
  
  changeContactsPage(page: number) {
    if (page >= 1 && page <= this.getContactsTotalPages()) {
      this.contactsCurrentPage = page;
    }
  }
  
  getContactsPageNumbers(): number[] {
    const totalPages = this.getContactsTotalPages();
    const pages: number[] = [];
    const maxPages = 5; // Maximum number of page buttons to show
    
    let startPage = Math.max(1, this.contactsCurrentPage - Math.floor(maxPages / 2));
    let endPage = Math.min(totalPages, startPage + maxPages - 1);
    
    // Adjust start page if we're near the end
    if (endPage - startPage < maxPages - 1) {
      startPage = Math.max(1, endPage - maxPages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }
  
  // Update the selectAllContacts method to work with pagination
  selectAllContacts() {
    const allContacts = this.filteredContacts(); // Get all filtered contacts, not just current page
    const allPhoneNumbers = allContacts.map(contact => contact.phoneNumber);
    
    // Add all phone numbers that aren't already selected
    allPhoneNumbers.forEach(phoneNumber => {
      if (!this.phoneNumbers.includes(phoneNumber)) {
        this.phoneNumbers.push(phoneNumber);
      }
    });
    
    this.updateCostEstimate();
  }
  
  updatePhoneNumbersDisplay(): void {
    // Muestra nombre y número juntos en la visualización
    this.phoneNumbersDisplay = this.phoneNumbers
      .map(num => this.getContactDisplay(num))
      .join(', ');
  }

  clearSelectedContacts(): void {
    this.phoneNumbers = [];
    this.updateCostEstimate();
    this.updatePhoneNumbersDisplay(); // Limpia el campo "To:"
  }

  // Función para limpiar números de teléfono
  private cleanPhoneNumbers(phoneNumbers: string[]): string[] {
    return phoneNumbers.map(phone => {
      // Remover espacios, paréntesis, guiones y otros caracteres especiales
      // Mantener solo números y el signo +
      return phone.replace(/[^\d+]/g, '');
    }).filter(phone => phone.length > 0); // Filtrar números vacíos
  }

  // Función para limpiar un solo número de teléfono
  private cleanSinglePhoneNumber(phoneNumber: string): string {
    if (!phoneNumber) return '';
    // Remover espacios, paréntesis, guiones y otros caracteres especiales
    // Mantener solo números y el signo +
    return phoneNumber.replace(/[^\d+]/g, '');
  }
}
