import { Component, OnInit } from '@angular/core';
import { UsermanagementService } from 'src/app/services/Logic/AdminLogic/usermanagement.service';
import { UserManagement } from 'src/app/interface/usermanagement.interface';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit {
  users: UserManagement[] = []; // Lista de usuarios cargados desde la base de datos
  filteredUsersList: UserManagement[] = []; // Lista filtrada de usuarios
  currentUser: Partial<UserManagement> = {
    username: '',
    email: '',
    password: '',
    roles: ''
  };
  isEditMode: boolean = false;
  searchTerm: string = ''; // Término de búsqueda
  roleFilter: string = ''; // Filtro por rol

  // Available roles for selection
  availableRoles = [
    {
      value: 'admin',
      label: 'Administrator',
      description: 'Full system access with all permissions',
      icon: 'fa-crown'
    },
    {
      value: 'moderator',
      label: 'Moderator',
      description: 'Manage content and moderate user activities',
      icon: 'fa-shield-halved'
    },
    {
      value: 'user',
      label: 'User',
      description: 'Basic user access with limited permissions',
      icon: 'fa-user'
    }
  ];

  constructor(private userManagementService: UsermanagementService) {}

  ngOnInit(): void {
    this.loadUsers(); // Cargar usuarios al inicializar el componente
    this.setupModalEventListeners(); // Configurar event listeners del modal
  }

  // Configurar event listeners para el modal
  private setupModalEventListeners() {
    const modalElement = document.getElementById('userModal');
    if (modalElement) {
      // Listener para cuando el modal se cierra completamente
      modalElement.addEventListener('hidden.bs.modal', () => {
        this.cleanupModalState();
      });

      // Listener para cuando el modal comienza a cerrarse
      modalElement.addEventListener('hide.bs.modal', () => {
        // Limpiar cualquier estado pendiente
        setTimeout(() => {
          this.cleanupModalState();
        }, 100);
      });
    }
  }

  // Limpiar el estado del modal y la interfaz
  private cleanupModalState() {
    // Limpiar cualquier backdrop que pueda haber quedado
    const backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(backdrop => backdrop.remove());
    
    // Asegurar que el body no tenga la clase modal-open
    document.body.classList.remove('modal-open');
    document.body.style.removeProperty('overflow');
    document.body.style.removeProperty('padding-right');
    
    // Resetear el formulario si no está ya limpio
    if (this.currentUser.username || this.currentUser.email || this.currentUser.password || this.currentUser.roles) {
      this.currentUser = { username: '', email: '', password: '', roles: '' };
      this.isEditMode = false;
    }
  }

  // Cargar todos los usuarios desde el servicio
  loadUsers() {
    this.userManagementService.listUsers().subscribe(
      (data) => {
        this.users = data; // Asignar los usuarios obtenidos a la lista
        this.filteredUsersList = data; // Inicializar la lista filtrada con todos los usuarios
      },
      (error) => {
        console.error('Error loading users:', error);
      }
    );
  }

  // Método para filtrar usuarios según el término de búsqueda y rol
  onSearchTermChange() {
    let filtered = this.users;

    // Filter by search term
    if (this.searchTerm) {
      const lowerCaseTerm = this.searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        (user.username?.toLowerCase() || '').includes(lowerCaseTerm) ||
        (user.email?.toLowerCase() || '').includes(lowerCaseTerm) ||
        (user.roles?.toLowerCase() || '').includes(lowerCaseTerm)
      );
    }

    // Filter by role
    if (this.roleFilter) {
      filtered = filtered.filter(user =>
        (user.roles?.toLowerCase() || '').includes(this.roleFilter.toLowerCase())
      );
    }

    this.filteredUsersList = filtered;
  }

  // Get CSS class for role badge
  getRoleBadgeClass(role: string): string {
    const normalizedRole = role?.toLowerCase() || '';
    switch (normalizedRole) {
      case 'admin':
      case 'administrator':
        return 'admin';
      case 'moderator':
        return 'moderator';
      case 'user':
        return 'user';
      default:
        return 'default';
    }
  }

  // Get icon for role
  getRoleIcon(role: string): string {
    const normalizedRole = role?.toLowerCase() || '';
    switch (normalizedRole) {
      case 'admin':
      case 'administrator':
        return 'fa-crown';
      case 'moderator':
        return 'fa-shield-halved';
      case 'user':
        return 'fa-user';
      default:
        return 'fa-user';
    }
  }

  // Abrir el modal para agregar un nuevo usuario
  addUser() {
    this.isEditMode = false;
    this.currentUser = { username: '', email: '', password: '', roles: 'user' };
    
    // Asegurar que cualquier modal anterior esté cerrado
    this.cleanupModalState();
    
    setTimeout(() => {
      const modalElement = document.getElementById('userModal');
      if (modalElement) {
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
      }
    }, 100);
  }

  // Abrir el modal para editar un usuario existente
  editUser(user: UserManagement) {
    this.isEditMode = true;
    this.currentUser = { ...user, password: '' }; // No mostrar la contraseña por razones de seguridad
    
    // Asegurar que cualquier modal anterior esté cerrado
    this.cleanupModalState();
    
    setTimeout(() => {
      const modalElement = document.getElementById('userModal');
      if (modalElement) {
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
      }
    }, 100);
  }
  

  // Guardar el usuario (crear o actualizar)
  saveUser() {
    if (this.isEditMode && this.currentUser.id) {
        // Actualizar usuario existente
        this.userManagementService
            .editUser(
                this.currentUser.id,
                this.currentUser.username || '',
                this.currentUser.email!,
                this.currentUser.password || '', // Enviar contraseña vacía si no se modifica
                undefined, // Suponiendo que driverLicense no se usa aquí
                this.currentUser.roles!
            )
            .subscribe(
                () => {
                    this.loadUsers(); // Recargar usuarios después de la actualización
                    this.resetForm(); // Restablecer el formulario
                },
                (error) => {
                    console.error('Error updating user:', error);
                }
            );
    } else {
        // Crear nuevo usuario
        this.userManagementService
            .createUser(
                this.currentUser.username!,
                this.currentUser.email!,
                this.currentUser.password!,
                this.currentUser.roles!
            )
            .subscribe(
                () => {
                    this.loadUsers(); // Recargar usuarios después de la creación
                    this.resetForm(); // Restablecer el formulario
                },
                (error) => {
                    console.error('Error creating user:', error);
                }
            );
    }
  }

  // Método mejorado para cerrar modal después de guardar
  private resetFormAndCloseModal() {
    const modalElement = document.getElementById('userModal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
      }
    }
    
    // El resto de la limpieza se hará en los event listeners
    setTimeout(() => {
      this.currentUser = { email: '', password: '', roles: '' };
      this.isEditMode = false;
    }, 200);
  }

  // Eliminar un usuario
  deleteUser(userId: number) {
    console.log('Intentando eliminar usuario con ID:', userId);
    const userToDelete = this.users.find(user => user.id === userId);
    if (userToDelete) {
      const confirmDelete = window.confirm(`¿Está seguro de que desea eliminar al usuario con email: ${userToDelete.email}?`);
      if (confirmDelete) {
        this.userManagementService.deleteUser(userId).subscribe(
          () => {
            console.log('Usuario eliminado con éxito:', userId);
            // Eliminar el usuario de la lista local
            this.users = this.users.filter(user => user.id !== userId);
            this.filteredUsersList = this.filteredUsersList.filter(user => user.id !== userId);
            // Limpiar cualquier estado del modal
            this.cleanupModalState();
          },
          (error) => {
            console.error('Error eliminando usuario:', error);
          }
        );
      }
    } else {
      console.warn('Usuario no encontrado con ID:', userId);
    }
  }

  // Restablecer el formulario y cerrar el modal
  private resetForm() {
    this.currentUser = { username: '', email: '', password: '', roles: '' };
    this.isEditMode = false;
    
    // Obtener el elemento del modal
    const modalElement = document.getElementById('userModal');
    if (modalElement) {
      try {
        // Intentar obtener la instancia existente del modal
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
          modal.hide();
        } else {
          // Si no hay instancia, crear una nueva y cerrarla
          const newModal = new bootstrap.Modal(modalElement);
          newModal.hide();
        }
        
        // Limpiar cualquier backdrop que pueda haber quedado
        setTimeout(() => {
          const backdrop = document.querySelector('.modal-backdrop');
          if (backdrop) {
            backdrop.remove();
          }
          // Asegurar que el body no tenga la clase modal-open
          document.body.classList.remove('modal-open');
          document.body.style.removeProperty('overflow');
          document.body.style.removeProperty('padding-right');
        }, 300);
        
      } catch (error) {
        console.warn('Error closing modal:', error);
        // Fallback: forzar el cierre manual del modal
        modalElement.classList.remove('show');
        modalElement.style.display = 'none';
        modalElement.setAttribute('aria-hidden', 'true');
        modalElement.removeAttribute('aria-modal');
        
        // Limpiar backdrop y estilos del body
        const backdrop = document.querySelector('.modal-backdrop');
        if (backdrop) {
          backdrop.remove();
        }
        document.body.classList.remove('modal-open');
        document.body.style.removeProperty('overflow');
        document.body.style.removeProperty('padding-right');
      }
    }
  }
}
