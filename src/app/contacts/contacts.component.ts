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
  styleUrls: ['./contacts.component.scss'],
})
export class ContactsComponent implements OnInit {
  importedGoogleContacts: ContactResponse[] = [];
  isLoadingGoogleContacts = false;

  private userId = localStorage.getItem('userId');
  newContact: ContactResponse = { name: '', phone_number: '', group: '', usuario: 0 };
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

  selectedContact: ContactResponse = { name: '', phone_number: '', group: '', usuario: 0 };

  paginatedContacts: ContactResponse[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 1;
  totalPagesArray: number[] = [1]; // Array for pagination display

  showImportContacts = false;

  filteredContacts: any[] = []; // Lista filtrada de contactos
  searchTerm: string = ''; // Término de búsqueda

  newGroup: { name: string } = { name: '' };

  // Nuevas propiedades para la funcionalidad de selección
  selectedContacts: Set<number> = new Set(); // Para trackear contactos seleccionados
  selectAllChecked: boolean = false; // Estado del checkbox "seleccionar todos"
  selectAllGlobalChecked: boolean = false; // Estado del checkbox "seleccionar todos globalmente"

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
    // Validate user session first
    this.validateUserSession();
    
    this.loadContacts();
    this.loadGroups();

    const modalElement = document.getElementById('contactModal');
    const modalElementGroup = document.getElementById('groupModal');

    if (modalElement) {
      this.modalInstance = new Modal(modalElement);
    }
    if (modalElementGroup) {
      this.modalInstanceGroup = new Modal(modalElementGroup);
    }
  }

  private validateUserSession(): void {
    const jwt = localStorage.getItem('jwt');
    const userId = localStorage.getItem('userId');
    const username = localStorage.getItem('username');
    
    console.log('Session validation:', { jwt: !!jwt, userId, username });
    
    if (!jwt || !userId || !username) {
      
    }
  }
    
  loadContacts() {
    this.contactsService.getContactsByUser(this.userId).subscribe(
      (contacts) => {
        this.contacts = contacts || []; // Ensure it's always an array
        this.filteredContacts = [...this.contacts]; // Update filtered list
        this.updatePagination(); // Update pagination
        console.log('Contacts:', contacts);
      },
      (error) => {
        console.error('Error fetching contacts:', error);
        this.contacts = []; // Set empty array on error
        this.filteredContacts = [];
        this.updatePagination();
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
    // Validate required fields
    if (!this.newContact.name?.trim()) {
      this.toastr.error('Contact name is required.', 'Validation Error', {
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

    if (!this.newContact.phone_number?.trim()) {
      this.toastr.error('Phone number is required.', 'Validation Error', {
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

    const userId = this.getUserId();
    if (!userId) return;

    // Debug: Check authentication state
    const jwt = localStorage.getItem('jwt');
    const userRole = localStorage.getItem('userRole');
    console.log('=== SAVE CONTACT DEBUG ===');
    console.log('JWT Token exists:', !!jwt);
    console.log('JWT Token preview:', jwt ? jwt.substring(0, 30) + '...' : 'None');
    console.log('User Role:', userRole);
    console.log('User ID:', userId);

    // Send data in the exact format expected by backend
    const contactPayload = {
        name: this.newContact.name.trim(),
        phone_number: this.newContact.phone_number.trim(), // Note: phone_number with underscore
        group: this.newContact.group?.trim() || '',
        userId: userId // Note: userId directly, not as object
    };

    this.isLoading = true;
    console.log('Saving single contact:', contactPayload);

    // Send as any to bypass TypeScript interface mismatch
    this.contactsService.addContact(contactPayload as any).subscribe({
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
            let errorMessage = 'Failed to save contact. Please try again.';
            if (error.error?.message) {
                errorMessage = error.error.message;
            } else if (error.message) {
                errorMessage = error.message;
            }

            this.toastr.error(errorMessage, 'Error ❌', {
                timeOut: 5000,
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
   
    
    const userId = parseInt(userIdString ?? '', 10);
    console.log('Parsed userId:', userId);
    
    if (isNaN(userId) || userId <= 0) {
      console.error('Invalid userId:', userIdString);
      this.toastr.error('Invalid user session. Please log in again.', 'Session Error', {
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
      return undefined;
    }
    
    return userId;
  }

  private resetForm(): void {
    this.newContact = { name: '', phone_number: '', group: '', usuario: 0 };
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
    this.selectedContact = { ...contact };
    console.log('Contact selected for editing:', this.selectedContact);
  }

  clearSelection() {
    this.selectedContact = { name: '', phone_number: '', group: '', usuario: 0 };
    console.log('Selection cleared');
  }

editContact() {
  if (!this.selectedContact.id) {
      this.toastr.error('Error: Contact without ID', 'Error ❌', {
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

  // Build the exact payload required by the backend
  const payload: any = {
    name: this.selectedContact.name?.trim() || '',
    phone_number: this.selectedContact.phone_number?.trim() || '',
    group: this.selectedContact.group?.trim() || ''
  };

  // Debug log the payload before sending
  console.log('editContact - sending payload for id', this.selectedContact.id, payload);

  this.contactsService.updateContact(this.selectedContact.id, payload).subscribe({
    next: (response) => {
      console.log('editContact success response:', response);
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
      this.loadContacts(); // Refresh list
    },
    error: (error) => {
      console.error('editContact error:', error);
      let msg = 'Contact cannot be updated';
      if (error?.error?.message) msg = error.error.message;
      else if (error?.message) msg = error.message;
      this.toastr.error(msg, 'Error ❌', {
        timeOut: 3000,
        progressBar: true,
        progressAnimation: 'decreasing',
        positionClass: 'toast-top-right',
        closeButton: true,
      });
    }
  });
}

removeContact(contactId: number) {
  if (!contactId) {
      this.toastr.error('Error: Contact without ID', 'Error ❌', {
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
          this.toastr.success('Contact deleted successfully', 'Success 🎉', {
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
          this.toastr.error('Contact cannot be deleted', 'Error ❌', {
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
      const userId = this.getUserId();
      if (!userId) {
        this.toastr.error('User not logged in. Cannot import contacts.', 'Error ❌', {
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

      const reader = new FileReader();
      reader.onload = (e: any) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawContacts = XLSX.utils.sheet_to_json<any>(worksheet);
        const contacts: ContactResponse[] = rawContacts.map((rawContact: any) => ({
          name: rawContact.Name,
          phone_number: rawContact['Phone Number'], // Use phoneNumber to match the interface
          group: rawContact.Group,
          usuario: userId // Store as number for internal use, will be converted to object when saving
        }));
        this.importedContacts = contacts;
        this.updateImportedPagination();

        this.loadContacts();
      };
      reader.readAsArrayBuffer(file);
    }
  }

  saveImportedContacts(): void {
    // Verificar que hay contactos para importar
    if (this.importedContacts.length === 0 && this.importedGoogleContacts.length === 0) {
      this.toastr.error('No contacts to save', 'Error ❌', {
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

    // Get userId
    const userId = this.getUserId();
    if (!userId) {
      this.toastr.error('User not logged in. Cannot save contacts.', 'Error ❌', {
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

    this.isLoading = true;
    
    // Combinar ambos arrays de contactos importados
    const allImportedContacts = [...this.importedContacts, ...this.importedGoogleContacts];
    
    console.log('Saving imported contacts in batch:', allImportedContacts);

    // Mostrar toast de inicio
    this.toastr.info(
      `Processing ${allImportedContacts.length} contacts...`, 
      'Import Starting 🚀', 
      {
        timeOut: 2000,
        progressBar: true,
        progressAnimation: 'increasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true,
        toastClass: 'info-toast',
        titleClass: 'info-toast-title',
        messageClass: 'info-toast-message',
      }
    );

    // Preparar los contactos con el formato correcto para el backend
    const contactsToSave = allImportedContacts.map(contact => ({
      name: contact.name,
      phone_number: contact.phone_number, // Note: phone_number with underscore
      group: contact.group || '',
      userId: userId // Note: userId directly, not as object
    }));



    // Usar el nuevo endpoint de batch
    this.contactsService.addContactsBatch(contactsToSave as any).subscribe({
      next: (response) => {
                this.isLoading = false;
        
        // Mostrar mensaje de éxito
        this.toastr.success(
          `${response.length} contacts imported successfully!`, 
          'Import Complete 🎉', 
          {
            timeOut: 4000,
            progressBar: true,
            progressAnimation: 'increasing',
            positionClass: 'toast-top-right',
            closeButton: true,
            enableHtml: true,
            toastClass: 'modern-toast',
            titleClass: 'modern-toast-title',
            messageClass: 'modern-toast-message',
          }
        );
        
        // Limpiar contactos importados y recargar la lista
        this.clearImportedContacts();
        this.clearImportedGoogleContacts();
        this.loadContacts(); // Recargar la lista de contactos
        
        // Opcional: cerrar el modal de import si existe
        // this.showImportContacts = false;
      },
      error: (error) => {
        this.isLoading = false;
        
        // Mostrar mensaje de error detallado
        let errorMessage = 'Failed to import contacts. Please try again.';
        
        if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        this.toastr.error(
          errorMessage, 
          'Import Failed ❌', 
          {
            timeOut: 5000,
            progressBar: true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-top-right',
            closeButton: true,
            enableHtml: true,
            toastClass: 'error-toast',
            titleClass: 'error-toast-title',
            messageClass: 'error-toast-message',
          }
        );
      }
    });
  }

  // Agregar método para limpiar contactos de Google si no existe
  clearImportedGoogleContacts(): void {
    this.importedGoogleContacts = [];
    // Actualizar la paginación después de limpiar contactos de Google
    this.updateImportedPagination();
  }

  // Asegurar que el método clearImportedContacts() incluya Google contacts
  clearImportedContacts() {
    this.importedContacts = [];
    this.importedGoogleContacts = []; // Agregar esta línea si no existe
    this.paginatedImportedContacts = [];
    this.importedTotalPages = 1;
    this.importedTotalPagesArray = [1];
    this.importedCurrentPage = 1;
    // Actualizar la paginación después de limpiar
    this.updateImportedPagination();
  }

  updateImportedPagination() {
    // Combinar contactos importados de archivos y de Google para calcular la paginación total
    const totalImportedContacts = this.importedContacts.length + this.importedGoogleContacts.length;
    this.importedTotalPages = Math.ceil(totalImportedContacts / this.importedItemsPerPage);
    this.importedTotalPagesArray = Array(this.importedTotalPages).fill(0).map((x, i) => i + 1);
    this.paginateImportedContacts();
  }

  changeImportedPage(page: number) {
    if (page < 1 || page > this.importedTotalPages) return;
    this.importedCurrentPage = page;
    this.paginateImportedContacts();
  }

  paginateImportedContacts() {
    // Combinar ambos arrays de contactos importados para la paginación
    const allImportedContacts = [...this.importedContacts, ...this.importedGoogleContacts];
    const start = (this.importedCurrentPage - 1) * this.importedItemsPerPage;
    const end = start + this.importedItemsPerPage;
    this.paginatedImportedContacts = allImportedContacts.slice(start, end);
  }

  async importContactsFromGoogle() {
    this.isLoadingGoogleContacts = true;
    try {
      await this.googleContactsService.signIn();
      const data = await this.googleContactsService.getContacts();
      
      // Get userId for proper contact creation
      const userId = this.getUserId();
      if (!userId) {
        throw new Error('User not logged in. Cannot import contacts.');
      }
      
      this.importedGoogleContacts = (data.connections || []).map((contact: any) => ({
        name: contact.names?.[0]?.displayName || 'No Name',
        phoneNumber: contact.phoneNumbers?.[0]?.value || 'No Phone',
        group: '', // Campo grupo vacío por defecto para contactos de Google
        usuario: userId // Store as number for internal use, will be converted to object when saving
      }));
      
      // Actualizar la paginación para mostrar los contactos importados en la tabla
      this.updateImportedPagination();

      this.toastr.success('Google contacts imported successfully.', 'Success 🎉', {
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
    } catch (error: any) {
      console.error('Error importing Google contacts:', error);
      
      let errorMessage = 'Google Contacts import failed.';
      if (error.message) {
        if (error.message.includes('Authentication expired')) {
          errorMessage = 'Authentication expired. Please try again.';
        } else if (error.message.includes('not authenticated')) {
          errorMessage = 'Authentication failed. Please allow access to your Google contacts.';
        } else if (error.message.includes('not logged in')) {
          errorMessage = 'Please log in to import contacts.';
        } else {
          errorMessage = error.message;
        }
      }
      
      this.toastr.error(errorMessage, 'Error ❌', {
       timeOut: 5000,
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

  // Método mejorado para filtrar contactos en tiempo real
  filterContacts(): void {
    const term = this.searchTerm.toLowerCase().trim();
    
    if (!term) {
      // Si no hay término de búsqueda, mostrar todos los contactos
      this.filteredContacts = [...this.contacts];
    } else {
      // Filtrar contactos que coincidan con el término
      this.filteredContacts = this.contacts.filter(contact =>
        contact.name.toLowerCase().includes(term) ||
        contact.phone_number.includes(term) ||
        (contact.group && contact.group.toLowerCase().includes(term))
      );
    }
    
    // Reset pagination y selección cuando se filtra
    this.currentPage = 1;
    this.selectedContacts.clear();
    this.selectAllChecked = false;
    this.selectAllGlobalChecked = false;
    this.updatePagination();
    
  }

  // Método para manejar cambios en el input de búsqueda en tiempo real
  onSearchChange(event: any): void {
    this.searchTerm = event.target.value;
    // Filtrar inmediatamente cuando el usuario escribe
    this.filterContacts();
  }

  // Método para limpiar la búsqueda
  clearSearch(): void {
    this.searchTerm = '';
    this.filterContacts();
  }

  // Método para seleccionar/deseleccionar todos los contactos de la página actual
  toggleSelectAll(event: any): void {
    const isChecked = event.target.checked;
    this.selectAllChecked = isChecked;
    
    if (isChecked) {
      // Seleccionar todos los contactos visibles en la página actual
      this.paginatedContacts.forEach(contact => {
        if (contact.id) {
          this.selectedContacts.add(contact.id);
        }
      });
    } else {
      // Deseleccionar todos los contactos de la página actual
      this.paginatedContacts.forEach(contact => {
        if (contact.id) {
          this.selectedContacts.delete(contact.id);
        }
      });
    }
    
    // Actualizar el estado del checkbox global
    this.updateSelectAllGlobalState();
    
    console.log('Selected contacts:', Array.from(this.selectedContacts));
  }

  // Método para seleccionar/deseleccionar TODOS los contactos filtrados
  toggleSelectAllGlobal(event: any): void {
    const isChecked = event.target.checked;
    this.selectAllGlobalChecked = isChecked;
    
    if (isChecked) {
      // Seleccionar todos los contactos filtrados (todas las páginas)
      this.filteredContacts.forEach(contact => {
        if (contact.id) {
          this.selectedContacts.add(contact.id);
        }
      });
      
      // También marcar el checkbox de la página actual
      this.selectAllChecked = true;
      
      this.toastr.info(
        `Selected all ${this.filteredContacts.length} contacts${this.searchTerm ? ' (filtered)' : ''}`, 
        'All Selected 📋', 
        {
          timeOut: 3000,
          progressBar: true,
          progressAnimation: 'increasing',
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true,
          toastClass: 'info-toast',
          titleClass: 'info-toast-title',
          messageClass: 'info-toast-message',
        }
      );
    } else {
      // Deseleccionar todos los contactos
      this.selectedContacts.clear();
      this.selectAllChecked = false;
      
      this.toastr.info(
        'All contacts deselected', 
        'Selection Cleared 🗑️', 
        {
          timeOut: 2000,
          progressBar: true,
          progressAnimation: 'increasing',
          positionClass: 'toast-top-right',
          closeButton: true,
          enableHtml: true,
          toastClass: 'info-toast',
          titleClass: 'info-toast-title',
          messageClass: 'info-toast-message',
        }
      );
    }
    
    console.log('Global selection changed. Selected contacts:', Array.from(this.selectedContacts));
  }

  // Método para seleccionar/deseleccionar un contacto individual
  toggleContactSelection(contact: ContactResponse, event: any): void {
    const isChecked = event.target.checked;
    
    if (!contact.id) return;
    
    if (isChecked) {
      this.selectedContacts.add(contact.id);
    } else {
      this.selectedContacts.delete(contact.id);
    }
    
    // Actualizar el estado del checkbox "seleccionar todos"
    this.updateSelectAllState();
    
    console.log('Contact selection changed:', contact.name, isChecked);
    console.log('Selected contacts:', Array.from(this.selectedContacts));
  }

  // Método para verificar si un contacto está seleccionado
  isContactSelected(contact: ContactResponse): boolean {
    return contact.id ? this.selectedContacts.has(contact.id) : false;
  }

  // Método para actualizar el estado del checkbox "seleccionar todos"
  private updateSelectAllState(): void {
    const visibleContactIds = this.paginatedContacts
      .filter(contact => contact.id)
      .map(contact => contact.id!);
    
    const selectedVisibleContacts = visibleContactIds.filter(id => 
      this.selectedContacts.has(id)
    );
    
    // Determinar el estado del checkbox "seleccionar todos"
    if (selectedVisibleContacts.length === 0) {
      this.selectAllChecked = false;
    } else if (selectedVisibleContacts.length === visibleContactIds.length) {
      this.selectAllChecked = true;
    } else {
      // Estado indeterminado (algunos seleccionados)
      this.selectAllChecked = false;
    }
    
    // Actualizar también el estado global
    this.updateSelectAllGlobalState();
  }

  // Método para actualizar el estado del checkbox "seleccionar todos globalmente"
  private updateSelectAllGlobalState(): void {
    const allFilteredContactIds = this.filteredContacts
      .filter(contact => contact.id)
      .map(contact => contact.id!);
    
    const selectedFilteredContacts = allFilteredContactIds.filter(id => 
      this.selectedContacts.has(id)
    );
    
    // Determinar el estado del checkbox global
    if (selectedFilteredContacts.length === 0) {
      this.selectAllGlobalChecked = false;
    } else if (selectedFilteredContacts.length === allFilteredContactIds.length) {
      this.selectAllGlobalChecked = true;
    } else {
      // Estado indeterminado (algunos seleccionados)
      this.selectAllGlobalChecked = false;
    }
  }

  // Método para eliminar contactos seleccionados en lote
  deleteSelectedContacts(): void {
    const selectedIds = Array.from(this.selectedContacts);
    
    if (selectedIds.length === 0) {
      this.toastr.warning('No contacts selected for deletion.', 'Warning ⚠️', {
        timeOut: 3000,
        progressBar: true,
        progressAnimation: 'increasing',
        positionClass: 'toast-top-right',
        closeButton: true,
        enableHtml: true,
        toastClass: 'warning-toast',
        titleClass: 'warning-toast-title',
        messageClass: 'warning-toast-message',
      });
      return;
    }

    // Confirmar eliminación
    const confirmDelete = confirm(`Are you sure you want to delete ${selectedIds.length} contact(s)?`);
    
    if (!confirmDelete) return;

    this.isLoading = true;
    let deletedCount = 0;
    let errorCount = 0;

    // Eliminar cada contacto seleccionado
    selectedIds.forEach((contactId, index) => {
      this.contactsService.deleteContact(contactId).subscribe({
        next: () => {
          deletedCount++;
          this.checkBatchDeleteCompletion(selectedIds.length, deletedCount, errorCount);
        },
        error: (error) => {
          console.error(`Error deleting contact ${contactId}:`, error);
          errorCount++;
          this.checkBatchDeleteCompletion(selectedIds.length, deletedCount, errorCount);
        }
      });
    });
  }

  // Método para verificar si la eliminación en lote ha terminado
  private checkBatchDeleteCompletion(total: number, deleted: number, errors: number): void {
    if (deleted + errors === total) {
      this.isLoading = false;
      
      if (deleted > 0) {
        this.toastr.success(
          `${deleted} contact(s) deleted successfully${errors > 0 ? ` (${errors} failed)` : ''}`, 
          'Deletion Complete 🗑️', 
          {
            timeOut: 4000,
            progressBar: true,
            progressAnimation: 'increasing',
            positionClass: 'toast-top-right',
            closeButton: true,
            enableHtml: true,
            toastClass: 'modern-toast',
            titleClass: 'modern-toast-title',
            messageClass: 'modern-toast-message',
          }
        );
        
        // Limpiar selección y recargar contactos
        this.selectedContacts.clear();
        this.selectAllChecked = false;
        this.loadContacts();
      }
      
      if (errors > 0 && deleted === 0) {
        this.toastr.error(
          'Failed to delete contacts. Please try again.', 
          'Deletion Failed ❌', 
          {
            timeOut: 3000,
            progressBar: true,
            progressAnimation: 'decreasing',
            positionClass: 'toast-top-right',
            closeButton: true,
            enableHtml: true,
            toastClass: 'error-toast',
            titleClass: 'error-toast-title',
            messageClass: 'error-toast-message',
          }
        );
      }
    }
  }

  // Método mejorado updatePagination que mantiene la selección
  updatePagination() {
    this.totalPages = Math.ceil(this.filteredContacts.length / this.itemsPerPage);
    
    // Crear array para la paginación con límite de páginas mostradas
    this.totalPagesArray = this.getPaginationArray();
    
    this.paginatedContacts = this.filteredContacts.slice(
      (this.currentPage - 1) * this.itemsPerPage, 
      this.currentPage * this.itemsPerPage
    );
    
    // Actualizar estado del checkbox "seleccionar todos" después de paginar
    this.updateSelectAllState();
  }

  // Método para generar un array de paginación inteligente
  getPaginationArray(): number[] {
    if (this.totalPages <= 7) {
      // Si hay 7 páginas o menos, mostrar todas
      return Array.from({ length: this.totalPages }, (_, i) => i + 1);
    }
    
    const pages: number[] = [];
    const current = this.currentPage;
    const total = this.totalPages;
    
    // Siempre mostrar la primera página
    pages.push(1);
    
    if (current <= 4) {
      // Si estamos cerca del inicio
      for (let i = 2; i <= Math.min(5, total - 1); i++) {
        pages.push(i);
      }
      if (total > 5) {
        pages.push(-1); // Separador "..."
      }
    } else if (current >= total - 3) {
      // Si estamos cerca del final
      if (total > 5) {
        pages.push(-1); // Separador "..."
      }
      for (let i = Math.max(total - 4, 2); i <= total - 1; i++) {
        pages.push(i);
      }
    } else {
      // Si estamos en el medio
      pages.push(-1); // Separador "..."
      for (let i = current - 1; i <= current + 1; i++) {
        pages.push(i);
      }
      pages.push(-1); // Separador "..."
    }
    
    // Siempre mostrar la última página (si es diferente de la primera)
    if (total > 1) {
      pages.push(total);
    }
    
    return pages;
  }

  // Método mejorado changePage que mantiene la selección
  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  // Getter para obtener el conteo de contactos seleccionados
  get selectedContactsCount(): number {
    return this.selectedContacts.size;
  }

  // Getter para verificar si hay contactos seleccionados
  get hasSelectedContacts(): boolean {
    return this.selectedContacts.size > 0;
  }

  // Getter para verificar si todos los contactos filtrados están seleccionados
  get allFilteredContactsSelected(): boolean {
    if (this.filteredContacts.length === 0) return false;
    
    const allFilteredContactIds = this.filteredContacts
      .filter(contact => contact.id)
      .map(contact => contact.id!);
    
    return allFilteredContactIds.every(id => this.selectedContacts.has(id));
  }

  // Método para obtener estadísticas de selección
  getSelectionStats(): { selected: number; total: number; percentage: number } {
    const selected = this.selectedContacts.size;
    const total = this.filteredContacts.length;
    const percentage = total > 0 ? Math.round((selected / total) * 100) : 0;
    
    return { selected, total, percentage };
  }

  // Método para trackear contactos en ngFor para mejor performance
  trackByContactId(index: number, contact: ContactResponse): any {
    return contact.id || index;
  }

  // Método para obtener el número de contacto considerando la paginación
  getContactNumber(index: number): number {
    return (this.currentPage - 1) * this.itemsPerPage + index + 1;
  }

  // Método helper para obtener el rango de elementos mostrados
  getShowingRange(): { from: number; to: number; total: number } {
    const from = (this.currentPage - 1) * this.itemsPerPage + 1;
    const to = Math.min(this.currentPage * this.itemsPerPage, this.filteredContacts.length);
    const total = this.filteredContacts.length;
    return { from, to, total };
  }
}