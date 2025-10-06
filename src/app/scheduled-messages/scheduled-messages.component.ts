import { Component, OnInit } from '@angular/core';
import { ScheduledMessagesService } from '../services/Logic/Sms/scheduled-messages.service';
import { ScheduledMessage } from '../interface/ScheduledMessage.interface';
import { ContactsService } from 'src/app/services/Logic/Contacts/contacts.service';
import { ContactResponse } from 'src/app/interface/contacts.interface';

declare var bootstrap: any;


@Component({
  selector: 'app-scheduled-messages',
  templateUrl: './scheduled-messages.component.html',
  styleUrls: ['./scheduled-messages.component.scss']
})
export class ScheduledMessagesComponent implements OnInit {
  scheduledMessages: ScheduledMessage[] = [];
  editingMessage: boolean = false;
  currentMessage: ScheduledMessage = this.getEmptyMessage();
  contacts: ContactResponse[] = [];
  loading = false;
  userId: number = 0;

  // Pagination properties
  currentPage = 1;
  itemsPerPage = 10;
  paginatedMessages: ScheduledMessage[] = [];
  filteredMessages: ScheduledMessage[] = [];
  searchTerm = '';

  // Contacts properties
  contactsLoading = false;
  selectedContacts: ContactResponse[] = [];
  currentContactsPage = 1;
  contactsPerPage = 5;
  paginatedContacts: ContactResponse[] = [];

  constructor(private scheduledMessagesService: ScheduledMessagesService, private contactsService: ContactsService) {}

  ngOnInit(): void {
    const storedUserId = localStorage.getItem('userId');
    this.userId = storedUserId ? +storedUserId : 0;
    this.loadMessages();
    this.loadContacts();
  }

   loadContacts() {
    this.contactsLoading = true;
    this.contactsService.getContactsByUser(this.userId).subscribe({
      next: (contacts) => {
        this.contacts = contacts;
        this.contactsLoading = false;
        this.updateContactsPagination();
      },
      error: (error) => {
        console.error('Error loading contacts:', error);
        this.contactsLoading = false;
      }
    });
  }


  loadMessages() {
    if (this.userId) {
      this.scheduledMessagesService.getById(this.userId).subscribe(message => {
        this.scheduledMessages = Array.isArray(message) ? message : [message];
        this.filteredMessages = [...this.scheduledMessages];
        this.updatePagination();
        console.log(this.scheduledMessages);
      });
    }
  }

  openNewMessageModal() {
    this.editingMessage = false;
    this.currentMessage = this.getEmptyMessage();
    this.currentMessage.userId = this.userId;
    this.selectedContacts = [];
    this.loadContacts();
  }

  editMessage(msg: ScheduledMessage) {
    this.editingMessage = true;
    this.currentMessage = { ...msg };
    this.selectedContacts = [];
    this.loadContacts();
  }

  saveMessage() {
    this.currentMessage.userId = this.userId;
    
    // Limpiar números de teléfono antes de enviar
    this.currentMessage.phone_numbers = this.cleanPhoneNumbers(this.currentMessage.phone_numbers);
    
    if (this.editingMessage && this.currentMessage.id) {
      this.scheduledMessagesService.update(this.currentMessage.id, this.currentMessage).subscribe(() => {
        this.loadMessages();
      });
    } else {
      this.scheduledMessagesService.create(this.currentMessage).subscribe(() => {
        this.loadMessages();
      });
      console.log(this.currentMessage);
    }

    // Cerrar el modal usando jQuery/Bootstrap
    const modalElement = document.getElementById('messageModal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
      }
    }
  }

  deleteMessage(msg: ScheduledMessage) {
    if (msg.id) {
      this.scheduledMessagesService.delete(msg.id).subscribe(() => {
        this.loadMessages();

      });
    }
  }

  private getEmptyMessage(): ScheduledMessage {
    return {
      id: 0,
      message: '',
      phone_numbers: '',
      scheduledDate: new Date(),
      creditValue: 0,
      isSent: false,
      status: 'Scheduled',
      userId: this.userId
    };
  }

  getCreditsForRecipients(recipients: string): number {
    if (!recipients) return 0;
    return recipients.split(',').filter(r => r.trim() !== '').length;
  }

  getCreditsForCurrentMessage(): number {
    return this.getCreditsForRecipients(this.currentMessage.phone_numbers);
  }

  // Pagination methods
  updatePagination() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedMessages = this.filteredMessages.slice(startIndex, endIndex);
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.updatePagination();
  }

  getCurrentPageIndex(index: number): number {
    return (this.currentPage - 1) * this.itemsPerPage + index + 1;
  }

  getStartIndex(): number {
    return (this.currentPage - 1) * this.itemsPerPage + 1;
  }

  getEndIndex(): number {
    const end = this.currentPage * this.itemsPerPage;
    return end > this.filteredMessages.length ? this.filteredMessages.length : end;
  }

  // Search and filter
  filterMessages() {
    if (!this.searchTerm) {
      this.filteredMessages = [...this.scheduledMessages];
    } else {
      this.filteredMessages = this.scheduledMessages.filter(msg =>
        msg.phone_numbers.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        msg.message.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        msg.status.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
    this.currentPage = 1;
    this.updatePagination();
  }

  // Contacts pagination methods
  updateContactsPagination() {
    const startIndex = (this.currentContactsPage - 1) * this.contactsPerPage;
    const endIndex = startIndex + this.contactsPerPage;
    this.paginatedContacts = this.contacts.slice(startIndex, endIndex);
  }

  onContactsPageChange(page: number) {
    this.currentContactsPage = page;
    this.updateContactsPagination();
  }

  // Contact selection methods
  toggleContactSelection(contact: ContactResponse) {
    const index = this.selectedContacts.findIndex(c => c.id === contact.id);
    if (index > -1) {
      this.selectedContacts.splice(index, 1);
    } else {
      this.selectedContacts.push(contact);
    }
    this.updatePhoneNumbers();
  }

  isContactSelected(contact: ContactResponse): boolean {
    return this.selectedContacts.some(c => c.id === contact.id);
  }

  selectAllContacts(event: any) {
    if (event.target.checked) {
      this.selectedContacts = [...this.contacts];
    } else {
      this.selectedContacts = [];
    }
    this.updatePhoneNumbers();
  }

  updatePhoneNumbers() {
    const phoneNumbers = this.selectedContacts.map(c => c.phone_number).join(', ');
    this.currentMessage.phone_numbers = phoneNumbers;
  }

  // Función para limpiar números de teléfono
  private cleanPhoneNumbers(phoneNumbers: string): string {
    if (!phoneNumbers) return '';
    
    return phoneNumbers
      .split(',')
      .map(phone => {
        // Remover espacios, paréntesis, guiones y otros caracteres especiales
        // Mantener solo números y el signo +
        return phone.replace(/[^\d+]/g, '');
      })
      .filter(phone => phone.length > 0) // Filtrar números vacíos
      .join(',');
  }

  // Statistics methods
  getScheduledCount(): number {
    return this.scheduledMessages.filter(msg => msg.status === 'Scheduled').length;
  }

  getSentCount(): number {
    return this.scheduledMessages.filter(msg => msg.status === 'Sent').length;
  }

  getTotalCredits(): number {
    return this.scheduledMessages.reduce((total, msg) => total + (msg.creditValue || 0), 0);
  }
}
