import { Component, OnInit } from '@angular/core';
import { PaymentService } from '../../services/Logic/Payment/payment.service';

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.scss']
})
export class TransactionsComponent implements OnInit {
  transactions: any[] = []; // Lista completa de transacciones
  filteredTransactions: any[] = []; // Lista filtrada completa
  paginatedTransactions: any[] = []; // Lista paginada para mostrar en la tabla
  filters = { user: '', date: '', status: '' };
  currentPage = 1;
  totalPages = 1;
  itemsPerPage = 10;

  constructor(private paymentService: PaymentService) {}

  ngOnInit(): void {
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.paymentService.getTransactions().subscribe(
      (data) => {
        this.transactions = data;
        this.applyFilters();
      },
      (error) => {
        console.error('Error al cargar las transacciones:', error);
      }
    );
  }

  applyFilters(): void {
    // Filtrar las transacciones según los filtros aplicados
    this.filteredTransactions = this.transactions.filter((transaction) => {
      const matchesUser = this.filters.user
        ? transaction.user.toLowerCase().includes(this.filters.user.toLowerCase())
        : true;
      const matchesDate = this.filters.date
        ? new Date(transaction.date).toISOString().split('T')[0] === this.filters.date
        : true;
      const matchesStatus = this.filters.status
        ? transaction.status.toLowerCase() === this.filters.status.toLowerCase()
        : true;
      return matchesUser && matchesDate && matchesStatus;
    });

    // Calcular el número total de páginas
    this.totalPages = Math.ceil(this.filteredTransactions.length / this.itemsPerPage);
    this.currentPage = 1; // Reiniciar a la primera página
    this.updatePagination();
  }

  updatePagination(): void {
    // Calcular los índices de inicio y fin para la página actual
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;

    // Actualizar la lista paginada
    this.paginatedTransactions = this.filteredTransactions.slice(startIndex, endIndex);
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  exportToExcel(): void {
    console.log('Exportar a Excel no implementado aún.');
    // Implementar lógica para exportar a Excel
  }

  exportToPDF(): void {
    console.log('Exportar a PDF no implementado aún.');
    // Implementar lógica para exportar a PDF
  }

  viewDetails(transaction: any): void {
    console.log('Detalles de la transacción:', transaction);
    // Implementar lógica para mostrar detalles de la transacción
  }
}
