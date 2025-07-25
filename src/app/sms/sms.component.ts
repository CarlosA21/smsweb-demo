import { Component, ElementRef, ViewChild } from '@angular/core';
import { HorisenSmsService } from '../services/Logic/Sms/horisen-sms.service';
import { trigger, transition, style, animate, state } from '@angular/animations';
import { ContactResponse } from '../interface/contacts.interface';
import { ContactsService } from '../services/Logic/Contacts/contacts.service';
import { PaymentService } from '../services/Logic/Payment/payment.service';
import { ToastrService } from 'ngx-toastr';
import { Modal } from 'bootstrap';  // Import Bootstrap for modal functionality

@Component({
  selector: 'app-sms',
  templateUrl: './sms.component.html',
  styleUrls: ['./sms.component.scss'],
  
})
export class SmsComponent {

  private modalInstance: any;
  private modalInstanceGroup: any;
  
  private userId = localStorage.getItem('userId');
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

  constructor(
    private smsService: HorisenSmsService,
    private contactsService: ContactsService,
    private paymentService: PaymentService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.loadContacts();

    const modalElement = document.getElementById('selectContactModal');
    const modalElementGroup = document.getElementById('scheduleMessageModal');

    if (modalElement) {
      this.modalInstance = new Modal(modalElement);
    }
    if (modalElementGroup) {
      this.modalInstanceGroup = new Modal(modalElementGroup); // Corrected initialization
    }
    
    // Corrected ID
    this.loadCredits();
  }

  
  loadCredits() {
    this.paymentService.getCreditBalance().subscribe(
      (credits) => {
        this.creditBalance = credits;
        this.updateSendButtonState();
      },
      (error) => {
        console.error('Error fetching credits:', error);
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
    this.contactsService.getContactsByUser(this.userId).subscribe(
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
      this.toastr.error('Insufficient credits to send the message.', 'Error', {
        timeOut: 3000,
        progressBar: true,
        progressAnimation: 'increasing',
        toastClass: 'ngx-toastr toast-error'
      });
      return;
    }

    const receiver = this.phoneNumbers.join(','); // Join selected phone numbers into a single string

    const creditValue = this.costEstimate;
    const user = this.userId ? parseInt(this.userId) : 0;
    this.smsService.sendSms(receiver, this.messageValue, user, creditValue).subscribe(
      () => {
        this.toastr.success('Message sent successfully!', 'Success', {
          timeOut: 3000,
          progressBar: true,
          progressAnimation: 'increasing'
        });

        // Deduct credits after successfully sending the message
        if (this.userId !== null) {
          const numericUserId = parseInt(this.userId);
          this.paymentService.deductCredits(this.costEstimate, numericUserId).subscribe(
            () => {
              this.creditBalance -= this.costEstimate;
              this.updateSendButtonState();
            },
            (error) => {
              console.error('Error deducting credits:', error);
            }
          );
        } else {
          console.error('User ID is null');
        }
      },
      (error) => {
        console.error('Error sending message:', error);
        this.toastr.error('Failed to send the message.', 'Error', {
          timeOut: 3000,
          progressBar: true,
          progressAnimation: 'increasing',
          toastClass: 'ngx-toastr toast-error'
        });
      }
    );
  }

  scheduleMessage() {
    const scheduleDateTime = new Date(`${this.scheduleDate}T${this.scheduleTime}`);
    if (scheduleDateTime > new Date()) {
      this.smsService.scheduleSms(this.phoneNumbers, this.messageValue, scheduleDateTime).subscribe(
        () => {
          console.log('Message scheduled successfully!');
          this.closeScheduleModal();
        },
        (error) => {
          console.error('Error scheduling message:', error);
        }
      );
    } else {
      console.error('Scheduled time must be in the future.');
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
        contact.phoneNumber.includes(query) ||
        (contact.group && contact.group.toLowerCase().includes(query))
    );
  }

  selectAllContacts(): void {
    const visibleContacts = this.filteredContacts();
    visibleContacts.forEach(contact => {
      if (!this.phoneNumbers.includes(contact.phoneNumber)) {
        this.phoneNumbers.push(contact.phoneNumber);
      }
    });
    this.updateCostEstimate();
    this.updatePhoneNumbersDisplay(); // Actualiza el campo "To:"
  }

  updatePhoneNumbersDisplay(): void {
    this.phoneNumbersDisplay = this.phoneNumbers.join(', ');
  }

  clearSelectedContacts(): void {
    this.phoneNumbers = [];
    this.updateCostEstimate();
    this.updatePhoneNumbersDisplay(); // Limpia el campo "To:"
  }
}
