import { Component, OnInit } from '@angular/core';
import { UsermanagementService } from 'src/app/services/Logic/AdminLogic/usermanagement.service';
import { UserManagement } from 'src/app/interface/usermanagement.interface';

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit {
  users: UserManagement[] = []; // Lista de usuarios cargados desde la base de datos
  filteredUsersList: UserManagement[] = []; // Lista filtrada de usuarios
  currentUser: Partial<UserManagement> = {
    email: '',
    password: '',
    roles: ''
  };
  isEditMode: boolean = false;
  searchTerm: string = ''; // Término de búsqueda

  constructor(private userManagementService: UsermanagementService) {}

  ngOnInit(): void {
    this.loadUsers(); // Cargar usuarios al inicializar el componente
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

  // Método para filtrar usuarios según el término de búsqueda
  onSearchTermChange() {
    if (!this.searchTerm) {
      this.filteredUsersList = this.users; // Si no hay término de búsqueda, mostrar todos los usuarios
    } else {
      const lowerCaseTerm = this.searchTerm.toLowerCase();
      this.filteredUsersList = this.users.filter(user =>
        (user.username?.toLowerCase() || '').includes(lowerCaseTerm) ||
        (user.email?.toLowerCase() || '').includes(lowerCaseTerm) ||
        (user.roles?.toLowerCase() || '').includes(lowerCaseTerm)
      );
    }
  }

  // Abrir el modal para agregar un nuevo usuario
  addUser() {
    this.isEditMode = false;
    this.currentUser = { email: '', password: '', roles: '' };
  }

  // Abrir el modal para editar un usuario existente
  editUser(user: UserManagement) {
      this.isEditMode = true;
      this.currentUser = { ...user, password: '' }; // No mostrar la contraseña por razones de seguridad
    }
  

  // Guardar el usuario (crear o actualizar)
  saveUser() {
    if (this.isEditMode && this.currentUser.id) {
        // Actualizar usuario existente
        this.userManagementService
            .editUser(
                this.currentUser.id,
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
            this.resetForm(); // Restablecer el formulario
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
    this.currentUser = { email: '', password: '', roles: '' };
    this.isEditMode = false;
    const modal = document.getElementById('userModal') as any;
    if (modal) {
      modal.classList.remove('show');
      modal.style.display = 'none';
      document.body.classList.remove('modal-open');
      const backdrop = document.querySelector('.modal-backdrop');
      if (backdrop) backdrop.remove();
    }
  }
}
