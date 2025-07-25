import { Component, OnInit } from '@angular/core';
import * as XLSX from 'xlsx';
import { Modal } from 'bootstrap';
import { ContactsService } from '../services/Logic/Contacts/contacts.service';
import { ContactResponse } from '../interface/contacts.interface';
import { AuthService } from '../services/Security/Auth.service';
import { ToastrService, GlobalConfig } from 'ngx-toastr';
import { GoogleContactsServiceService } from '../services/Logic/Contacts/google-contacts-service.service';
import { Group } from '../interface/group.interface';

@Component({
  selector: 'app-contacts',
  templateUrl: './contacts.component.html',
  styleUrls: ['../../styles.scss'],
})
export class ContactsComponent implements OnInit {
  importedGoogleContacts: ContactResponse[] = [];
  isLoadingGoogleContacts = false;

  private userId = localStorage.getItem('userId');
  newContact: ContactResponse = { name: '', phoneNumber: '', group: '', usuario: 0 };
  showForm: boolean = false;
  private modalInstance: any;
  private modalInstanceGroup: any;
  isSidebarOpen = true;
  contacts: ContactResponse[] = [];
  importedContacts: ContactResponse[] = [];
  groups: Group[] = []; // Declare the groups property
  paginatedImportedContacts: ContactResponse[] = [];
  importedCurrentPage: number = 1;
  importedItemsPerPage: number = 10;
  importedTotalPages: number = 1;
  importedTotalPagesArray: number[] = [];
  isLoading: boolean = false;

  selectedContact: ContactResponse = { name: '', phoneNumber: '', group: '', usuario: 0 };

  paginatedContacts: ContactResponse[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 1;

  showImportContacts = false;

  filteredContacts: any[] = []; // Lista filtrada de contactos
  searchTerm: string = ''; // Término de búsqueda

  newGroup: { name: string } = { name: '' };

  constructor(
    private contactsService: ContactsService,
    private authService: AuthService,
    private toastr: ToastrService,
    private googleContactsService: GoogleContactsServiceService
  ) 
  {
    // Configuración predeterminada para los toastr
    /*this.toastr.toastrConfig = {
        timeOut: 4000,
        closeButton: true,
        progressBar: true,
        progressAnimation: 'increasing',
        positionClass: 'toast-bottom-right',
        easeTime: 300,
        tapToDismiss: true,
        maxOpened: 0, // Ensure this is explicitly a number
        newestOnTop: true,
        preventDuplicates: false,
        countDuplicates: false,
        resetTimeoutOnDuplicate: false,
        includeTitleDuplicates: false,
        autoDismiss: false,
        iconClasses: {
          error: 'toast-error',
          info: 'toast-info',
          success: 'toast-success',
          warning: 'toast-warning',
        },
        disableTimeOut: false,
        extendedTimeOut: 1000,
        toastClass: 'ngx-toastr',
        titleClass: 'toast-title',
        messageClass: 'toast-message',
        onActivateTick: false,
      } as GlobalConfig; // Use GlobalConfig directly to avoid type mismatch*/
  }

  ngOnInit() {
    this.loadContacts();

    const modalElement = document.getElementById('contactModal');
    const modalElementGroup = document.getElementById('groupModal'); // Corrected ID

    
    if (modalElement) {
      this.modalInstance = new Modal(modalElement);
    }
    if (modalElementGroup) {
      this.modalInstanceGroup = new Modal(modalElementGroup); // Corrected initialization
    }
    // Initialize filtered contacts
    this.filteredContacts = [...this.contacts];

    // Load groups
    this.loadGroups();
  }
    
  loadContacts() {
    this.contactsService.getContactsByUser(this.userId).subscribe(
      (contacts) => {
        this.contacts = contacts;
        this.filteredContacts = [...this.contacts]; // Actualiza la lista filtrada
        this.updatePagination();
        console.log('Contacts:', contacts);
      },
      (error) => {
        console.error('Error fetching contacts:', error);
      }
    );
  }

  loadGroups() {
    const userId = this.userId ? parseInt(this.userId, 10) : undefined;
    if (userId !== undefined) {
      this.contactsService.getGroupsById(userId).subscribe(
      (groups) => {
        this.groups = groups;
        console.log('Groups:', groups);
      },
      (error) => {
        console.error('Error fetching groups:', error);
      }
    );
    } else {
      console.warn('User ID is null or invalid.');
    }
  }
    
  
  saveUser(): void {
    const userId = this.getUserId();
    if (!userId) return;

    // Send usuario as an object with an id property
    const contactPayload: ContactResponse = {
        name: this.newContact.name,
        phoneNumber: this.newContact.phoneNumber,
        group: this.newContact.group,
        usuario: { id: userId } // <-- Fix: usuario must be an object
    };

    this.isLoading = true;
    console.log('Saving contact:', contactPayload);

    this.contactsService.addContact(contactPayload).subscribe({
        next: response => {
            console.log('Contact saved successfully:', response);
            this.toastr.success('Contact added successfully!', '🎉 Success', {
              timeOut: 3000,
              progressBar: true,
              progressAnimation: 'increasing',
              positionClass: 'toast-top-right',
              closeButton: true,
              enableHtml: true,
              toastClass: 'modern-toast',
              titleClass: 'modern-toast-title',
              messageClass: 'modern-toast-message',
            });
            this.resetForm();
            this.isLoading = false;
            this.loadContacts();
        },
        error: error => {
            console.error('Error saving contact:', error);
            this.toastr.error('Failed to save contact. Please try again.', 'Error ❌', {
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
            this.isLoading = false;
        }
    });
  }

  private getUserId(): number | undefined {
    const userIdString = localStorage.getItem('userId');
    if (!userIdString) {
      console.warn('User not logged in. Cannot save contact.');
      return undefined;
    }
    return parseInt(userIdString, 10);
  }

  private resetForm(): void {
    this.newContact = { name: '', phoneNumber: '', group: '', usuario: 0 };
  }
  
  openModal() {
    if (this.modalInstance) {
      this.modalInstance.show();
      this.loadGroups(); // Load groups when opening the modal
    }
  }

  openModalGroup() {
    if (this.modalInstanceGroup) {
      this.modalInstanceGroup.show();
    }
  }

  closeModal() {
    if (this.modalInstance) {
      this.modalInstance.hide();
    }
  }

  closeModalGroup(): void {
    if (this.modalInstanceGroup) {
      this.modalInstanceGroup.hide();
    }
  }
  
  isCreateContactVisible = false;

  toggleCreateContact() {
      this.isCreateContactVisible = !this.isCreateContactVisible;
      const createContactForm = document.getElementById('createContactForm');
      if (createContactForm) {
        createContactForm.style.display = this.isCreateContactVisible ? 'block' : 'none';
      }
  }

  toggleImportContacts() {
    this.showImportContacts = !this.showImportContacts;
  }

  selectContact(contact: ContactResponse) {
    if (this.selectedContact.id === contact.id) {
        this.selectedContact = { name: '', phoneNumber: '', group: '', usuario: 0 };
    } else {
        this.selectedContact = { ...contact };
    }
}

editContact() {
  if (!this.selectedContact.id) {
      console.error('No se puede editar: Contacto sin ID');
      this.toastr.error('Error: Contacto sin ID', 'Error ❌', {
        timeOut: 3000,
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true, // Permitir HTML para personalización
        toastClass: 'error-toast', // Clase personalizada para el toastr de error
        titleClass: 'error-toast-title', // Clase personalizada para el título
        messageClass: 'error-toast-message', // Clase personalizada para el mensaje
      });
      return;
  }

  this.contactsService.updateContact(this.selectedContact.id, this.selectedContact).subscribe({
      next: response => {
          console.log('Contacto editado:', response);
          this.toastr.success('Contact updated successfully', 'Éxito 🎉', {
             timeOut: 3000,
              progressBar: true,
              progressAnimation: 'increasing',
              positionClass: 'toast-top-right',
              closeButton: true,
              enableHtml: true,
              toastClass: 'modern-toast',
              titleClass: 'modern-toast-title',
              messageClass: 'modern-toast-message',
          });
          this.loadContacts();  // Recargar la lista de contactos
      },
      error: error => {
          console.error('Error al editar contacto:', error);
          this.toastr.error('No se pudo actualizar el contacto', 'Error ❌', {
            timeOut: 3000,
            progressBar: true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-top-right',
            closeButton: true,
            enableHtml: true, // Permitir HTML para personalización
            toastClass: 'error-toast', // Clase personalizada para el toastr de error
            titleClass: 'error-toast-title', // Clase personalizada para el título
            messageClass: 'error-toast-message', // Clase personalizada para el mensaje
          });
      }
  });
}

removeContact(contactId: number) {
  if (!contactId) {
      console.error('No se puede eliminar: Contacto sin ID');
      this.toastr.error('Error: Contacto sin ID', 'Error ❌', {
        timeOut: 3000,
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true, // Permitir HTML para personalización
        toastClass: 'error-toast', // Clase personalizada para el toastr de error
        titleClass: 'error-toast-title', // Clase personalizada para el título
        messageClass: 'error-toast-message', // Clase personalizada para el mensaje
      });
      return;
  }

  this.contactsService.deleteContact(contactId).subscribe({
      next: () => {
          console.log('Contacto eliminado con éxito');
          this.toastr.success('Contacto eliminado correctamente', 'Éxito 🎉', {
              timeOut: 3000,
              progressBar: true,
              progressAnimation: 'increasing',
              positionClass: 'toast-top-right',
              closeButton: true,
              enableHtml: true,
              toastClass: 'modern-toast',
              titleClass: 'modern-toast-title',
              messageClass: 'modern-toast-message',
          });
          this.loadContacts();
      },
      error: error => {
          console.error('Error al eliminar contacto:', error);
          this.toastr.error('No se pudo eliminar el contacto', 'Error ❌', {
            timeOut: 3000,
            progressBar: true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-top-right',
            closeButton: true,
            enableHtml: true, // Permitir HTML para personalización
            toastClass: 'error-toast', // Clase personalizada para el toastr de error
            titleClass: 'error-toast-title', // Clase personalizada para el título
            messageClass: 'error-toast-message', // Clase personalizada para el mensaje
          });
      }
  });
}

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawContacts = XLSX.utils.sheet_to_json<any>(worksheet);
        console.log('Raw Contacts:', rawContacts); // Log the raw data
        const contacts: ContactResponse[] = rawContacts.map((rawContact: any) => ({
          name: rawContact.Name,
          phoneNumber: rawContact['Phone Number'], // Ensure this matches the key in the XLSX file
          group: rawContact.Group,
          usuario: this.userId ? parseInt(this.userId, 10) : 0 // Default value or map accordingly
        }));
        console.log('Mapped Contacts:', contacts); // Log the mapped data
        this.importedContacts = contacts;
        this.updateImportedPagination();

        this.loadContacts();
      };
      reader.readAsArrayBuffer(file);
    }
  }

  saveImportedContacts() {
    this.isLoading = true;
    this.importedContacts.forEach(contact => {
      this.newContact = contact;
      this.saveUser();
    });
    this.isLoading = false;
    this.toastr.success('Imported contacts added successfully!','Success 🎉', {
        timeOut: 3000,
        progressBar: true,
        progressAnimation: 'increasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true,
        toastClass: 'modern-toast',
        titleClass: 'modern-toast-title',
        messageClass: 'modern-toast-message',
    });
  }

  clearImportedContacts() {
    this.importedContacts = [];
    this.paginatedImportedContacts = [];
    this.importedTotalPages = 1;
    this.importedTotalPagesArray = [1];
    this.importedCurrentPage = 1;
  }

  updateImportedPagination() {
    this.importedTotalPages = Math.ceil(this.importedContacts.length / this.importedItemsPerPage);
    this.importedTotalPagesArray = Array(this.importedTotalPages).fill(0).map((x, i) => i + 1);
    this.paginateImportedContacts();
  }

  changeImportedPage(page: number) {
    if (page < 1 || page > this.importedTotalPages) return;
    this.importedCurrentPage = page;
    this.paginateImportedContacts();
  }

  paginateImportedContacts() {
    const start = (this.importedCurrentPage - 1) * this.importedItemsPerPage;
    const end = start + this.importedItemsPerPage;
    this.paginatedImportedContacts = this.importedContacts.slice(start, end);
  }

  async importContactsFromGoogle() {
    this.isLoadingGoogleContacts = true;
    try {
      await this.googleContactsService.signIn();
      const data = await this.googleContactsService.getContacts();
      this.importedGoogleContacts = (data.connections || []).map((contact: any) => ({
        name: contact.names?.[0]?.displayName || 'No Name',
        phoneNumber: contact.phoneNumbers?.[0]?.value || 'No Phone',
      }));
      this.toastr.success('Contactos importados desde Google con éxito.', 'Success 🎉', {
        timeOut: 3000,
        progressBar: true,
        progressAnimation: 'increasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true,
        toastClass: 'modern-toast',
        titleClass: 'modern-toast-title',
        messageClass: 'modern-toast-message',
      });
    } catch (error) {
      console.error('Error al importar contactos de Google:', error);
      this.toastr.error('Google Contacts import failed.', 'Error ❌', {
       timeOut: 3000,
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true, // Permitir HTML para personalización
        toastClass: 'error-toast', // Clase personalizada para el toastr de error
        titleClass: 'error-toast-title', // Clase personalizada para el título
        messageClass: 'error-toast-message', // Clase personalizada para el mensaje
      }); 
    } finally {
      this.isLoadingGoogleContacts = false;
    }
  }

  saveGroup(): void {
    if (!this.newGroup.name.trim()) {
      this.toastr.error('Group name is required.', 'Error ❌', {
        timeOut: 3000,
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true, // Permitir HTML para personalización
        toastClass: 'error-toast', // Clase personalizada para el toastr de error
        titleClass: 'error-toast-title', // Clase personalizada para el título
        messageClass: 'error-toast-message', // Clase personalizada para el mensaje
      });
      return;
    }
  
    this.isLoading = true; // Show loading state
    const group: Group = { group_name: this.newGroup.name }; // Ensure it matches the Group interface
    this.contactsService.addGroup(group).subscribe({
      next: () => {
        this.toastr.success('Group created successfully!', 'Success 🎉', {
           timeOut: 3000,
            progressBar: true,
            progressAnimation: 'increasing',
            positionClass: 'toast-top-right',
            closeButton: true,
            enableHtml: true,
            toastClass: 'modern-toast',
            titleClass: 'modern-toast-title',
            messageClass: 'modern-toast-message',
        },
          
        );
        this.newGroup = { name: '' }; // Reset the form
        this.closeModalGroup(); // Close the modal
        this.isLoading = false; // Hide loading state
      },
      error: (error) => {
        console.error('Error creating group:', error);
        this.toastr.error('Failed to create group.', 'Error ❌', {
          timeOut: 3000,
          progressBar: true,
          progressAnimation: 'decreasing',
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true, // Permitir HTML para personalización
          toastClass: 'error-toast', // Clase personalizada para el toastr de error
          titleClass: 'error-toast-title', // Clase personalizada para el título
          messageClass: 'error-toast-message', // Clase personalizada para el mensaje
        });
        this.isLoading = false; // Hide loading state
      },
    });
  }

  onSubmit() {
    // Handle form submission
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.contacts.length / this.itemsPerPage);
    this.paginatedContacts = this.contacts.slice((this.currentPage - 1) * this.itemsPerPage, this.currentPage * this.itemsPerPage);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  toggleSelectAll(event: any) {
    const isChecked = event.target.checked;
    // Implement select all logic
  }

  get totalPagesArray() {
    return Array(this.totalPages).fill(0).map((x, i) => i + 1);
  }

  filterContacts(): void {
    const term = this.searchTerm.toLowerCase();
    this.filteredContacts = this.contacts.filter(contact =>
      contact.name.toLowerCase().includes(term) ||
      contact.phoneNumber.includes(term) ||
      (contact.group && contact.group.toLowerCase().includes(term))
    );
  }
}