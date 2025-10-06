import { Component, OnInit } from '@angular/core';
import { PaymentService } from '../../services/Logic/Payment/payment.service';

interface Transaction {
  creditAccountId: string;
  type: string;
  paymentMethod: string;
  credits: number;
  date: Date;
  // Campos calculados/derivados para la UI
  id?: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  customerAvatar?: string;
  amount?: number;
  currency?: string;
  paymentMethodIcon?: string;
  status?: string;
  description?: string;
  planName?: string;
}

interface TransactionFilters {
  search: string;
  type: string;
  paymentMethod: string;
  dateFrom: string;
  dateTo: string;
  minCredits: number | null;
  maxCredits: number | null;
  creditAccountId: string;
}

interface TransactionStats {
  totalCredits: number;
  totalTransactions: number;
  averageCredits: number;
  transactionsGrowth: number;
  creditsGrowth: number;
}

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.scss']
})
export class TransactionsComponent implements OnInit {
  // Data properties
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  
  // Filter and search properties
  filters: TransactionFilters = {
    search: '',
    type: '',
    paymentMethod: '',
    dateFrom: '',
    dateTo: '',
    minCredits: null,
    maxCredits: null,
    creditAccountId: ''
  };
  
  showFilters = false;
  
  // Pagination properties
  currentPage = 1;
  itemsPerPage = 10;
  totalItems = 0;
  itemsPerPageOptions = [5, 10, 25, 50, 100];
  
  // Sorting properties
  sortField = 'date';
  sortDirection: 'asc' | 'desc' = 'desc';
  
  // Loading and selection
  loading = false;
  selectedTransactions: string[] = [];
  
  // Statistics
  stats: TransactionStats = {
    totalCredits: 0,
    totalTransactions: 0,
    averageCredits: 0,
    transactionsGrowth: 0,
    creditsGrowth: 0
  };

  constructor(private paymentService: PaymentService) { }

  ngOnInit(): void {
    this.loadTransactions();
  }

  // Data loading methods
  loadTransactions(): void {
    this.loading = true;
    
    this.paymentService.getTransactions().subscribe(
      (data) => {
        this.transactions = this.transformApiData(data);
        this.applyFilters();
        this.calculateStats();
        this.loading = false;
      },
      (error) => {
        console.error('Error loading transactions from API:', error);
        // Fallback a datos de muestra si la API falla
        this.transactions = this.getSampleTransactions();
        this.applyFilters();
        this.calculateStats();
        this.loading = false;
      }
    );
  }

  private transformApiData(apiData: any): Transaction[] {
    // Manejar tanto arrays como objetos que contengan arrays
    let dataArray: any[] = [];
    
    if (Array.isArray(apiData)) {
      dataArray = apiData;
    } else if (apiData && typeof apiData === 'object') {
      // Si el objeto tiene propiedades que contienen arrays
      if (apiData.transactions && Array.isArray(apiData.transactions)) {
        dataArray = apiData.transactions;
      } else if (apiData.data && Array.isArray(apiData.data)) {
        dataArray = apiData.data;
      } else {
        // Intentar encontrar cualquier propiedad que sea un array
        const arrays = Object.values(apiData).filter(value => Array.isArray(value));
        if (arrays.length > 0) {
          dataArray = arrays[0] as any[];
        }
      }
    }

    if (!Array.isArray(dataArray) || dataArray.length === 0) {
      console.warn('No transaction data found in API response:', apiData);
      return [];
    }

    return dataArray.map((item, index) => {
      // Procesar credits de forma más robusta
      let creditsValue = 0;
      if (item.credits !== undefined && item.credits !== null) {
        if (typeof item.credits === 'number') {
          creditsValue = item.credits;
        } else if (typeof item.credits === 'string') {
          creditsValue = parseFloat(item.credits) || 0;
        } else {
          creditsValue = Number(item.credits) || 0;
        }
      }
      
      // Trabajar solo con los campos que devuelve la API
      const transaction: Transaction = {
        // Campos principales de la API
        creditAccountId: item.creditAccountId || `ACC-${Date.now()}-${index}`,
        type: item.type || 'purchase',
        paymentMethod: item.paymentMethod || 'Credit Card',
        credits: creditsValue,
        date: item.date ? new Date(item.date) : new Date(),
        
        // Campos derivados para la UI usando solo los datos disponibles
        id: item.id || item.creditAccountId || `TXN-${Date.now()}-${index}`,
        customerId: item.creditAccountId,
        customerName: this.getCustomerDisplayName(item.creditAccountId),
        customerEmail: this.getCustomerDisplayEmail(item.creditAccountId),
        customerAvatar: this.generateCustomerAvatar(this.getCustomerDisplayName(item.creditAccountId)),
        amount: this.calculateAmountFromCredits(creditsValue, item.type),
        currency: 'USD',
        paymentMethodIcon: this.getPaymentMethodIcon(item.paymentMethod || 'Credit Card'),
        status: this.deriveStatus(item.type),
        description: this.generateDescription(item.type, creditsValue),
        planName: this.derivePlanName(creditsValue)
      };

      return transaction;
    });
  }

  private getCustomerDisplayName(creditAccountId: string): string {
    if (!creditAccountId) {
      return 'Unknown Customer';
    }

    // Si el creditAccountId parece ser un email, extraer la parte del usuario
    if (creditAccountId.includes('@')) {
      const emailUser = creditAccountId.split('@')[0];
      return emailUser
        .split('.')
        .map((part: string) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    }

    // Si parece ser un username simple, capitalizarlo
    if (creditAccountId.length > 0 && !creditAccountId.includes(' ')) {
      return creditAccountId.charAt(0).toUpperCase() + creditAccountId.slice(1);
    }

    // Para IDs numéricos o alfanuméricos
    return `Customer ${creditAccountId}`;
  }

  private getCustomerDisplayEmail(creditAccountId: string): string {
    if (!creditAccountId) {
      return 'unknown@email.com';
    }

    // Si ya es un email, devolverlo
    if (creditAccountId.includes('@')) {
      return creditAccountId;
    }

    // Generar un email basado en el creditAccountId
    return `${creditAccountId.toLowerCase()}@email.com`;
  }

  private generateCustomerAvatar(customerName: string): string {
    if (!customerName || customerName === 'Unknown') {
      return 'https://via.placeholder.com/45/6c757d/ffffff?text=?';
    }
    
    const colors = ['667eea', '27ae60', 'f39c12', '9b59b6', 'e74c3c', '3498db', '1abc9c', 'e67e22'];
    const hash = this.hashString(customerName);
    const color = colors[hash % colors.length];
    
    // Obtener las iniciales del nombre
    const initials = customerName
      .split(' ')
      .map(name => name.charAt(0).toUpperCase())
      .slice(0, 2) // Máximo 2 iniciales
      .join('');
    
    return `https://via.placeholder.com/45/${color}/ffffff?text=${initials}`;
  }

  private generateCustomerEmail(customerName: string): string {
    if (!customerName || customerName === 'Unknown') {
      return 'unknown@email.com';
    }
    
    const name = customerName.toLowerCase()
      .replace(/[^a-z\s]/g, '') // Remover caracteres especiales
      .replace(/\s+/g, '.'); // Reemplazar espacios con puntos
    
    return `${name}@email.com`;
  }

  private calculateAmountFromCredits(credits: number, type: string): number {
    if (credits === undefined || credits === null || isNaN(credits)) {
      console.warn('Invalid credits value for amount calculation:', credits);
      return 0;
    }
    
    // Calcular monto basado en créditos (asumiendo 1 crédito = $0.10)
    const amount = credits * 0.10;
    const finalAmount = type === 'refund' ? -amount : amount;
    
    return finalAmount;
  }

  private deriveStatus(type: string): string {
    switch (type?.toLowerCase()) {
      case 'purchase':
      case 'credit':
        return 'completed';
      case 'refund':
        return 'refunded';
      case 'pending':
        return 'pending';
      default:
        return 'completed';
    }
  }

  private generateDescription(type: string, credits: number): string {
    switch (type?.toLowerCase()) {
      case 'purchase':
        return `SMS Credits Purchase - ${credits} credits`;
      case 'refund':
        return `Refund - ${Math.abs(credits)} credits`;
      case 'credit':
        return `Credit Adjustment - ${credits} credits`;
      default:
        return `Transaction - ${credits} credits`;
    }
  }

  private derivePlanName(credits: number): string {
    if (credits >= 1000) return 'Enterprise Plan';
    if (credits >= 500) return 'Premium Plan';
    if (credits >= 250) return 'Standard Plan';
    return 'Basic Plan';
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }

  private getPaymentMethodIcon(method: string): string {
    switch (method?.toLowerCase()) {
      case 'paypal': return 'fab fa-paypal';
      case 'bank transfer': return 'fas fa-university';
      case 'credit card': return 'fas fa-credit-card';
      case 'debit card': return 'fas fa-credit-card';
      case 'credit adjustment': return 'fas fa-gift';
      case 'bonus': return 'fas fa-gift';
      default: return 'fas fa-credit-card';
    }
  }

  private getSampleTransactions(): Transaction[] {
    // Datos de muestra que coinciden con el formato real de la API
    const sampleData: Transaction[] = [
      {
        creditAccountId: 'ACC-001',
        type: 'purchase',
        paymentMethod: 'Credit Card',
        credits: 500,
        date: new Date('2024-01-15T10:30:00'),
        id: 'TXN-2024-001',
        customerId: 'ACC-001',
        customerName: 'John Smith',
        customerEmail: 'john.smith@email.com',
        customerAvatar: 'https://via.placeholder.com/45/667eea/ffffff?text=JS',
        amount: 50.00,
        currency: 'USD',
        paymentMethodIcon: 'fas fa-credit-card',
        status: 'completed',
        description: 'SMS Credits Purchase - 500 credits',
        planName: 'Premium Plan'
      },
      {
        creditAccountId: 'ACC-002',
        type: 'purchase',
        paymentMethod: 'PayPal',
        credits: 250,
        date: new Date('2024-01-14T14:22:00'),
        id: 'TXN-2024-002',
        customerId: 'ACC-002',
        customerName: 'Sarah Johnson',
        customerEmail: 'sarah.johnson@email.com',
        customerAvatar: 'https://via.placeholder.com/45/27ae60/ffffff?text=SJ',
        amount: 25.00,
        currency: 'USD',
        paymentMethodIcon: 'fab fa-paypal',
        status: 'completed',
        description: 'SMS Credits Purchase - 250 credits',
        planName: 'Standard Plan'
      },
      {
        creditAccountId: 'ACC-003',
        type: 'refund',
        paymentMethod: 'Credit Card',
        credits: 300,
        date: new Date('2024-01-13T09:15:00'),
        id: 'TXN-2024-003',
        customerId: 'ACC-003',
        customerName: 'Mike Wilson',
        customerEmail: 'mike.wilson@email.com',
        customerAvatar: 'https://via.placeholder.com/45/f39c12/ffffff?text=MW',
        amount: -30.00,
        currency: 'USD',
        paymentMethodIcon: 'fas fa-credit-card',
        status: 'refunded',
        description: 'Refund - 300 credits',
        planName: 'Standard Plan'
      }
    ];

    return sampleData;
  }

  // Statistics calculation - actualizado para trabajar con créditos
  calculateStats(): void {
    if (this.transactions.length === 0) {
      return;
    }

    const completedTransactions = this.transactions.filter(t => 
      t.status === 'completed' || t.type === 'purchase'
    );
    
    this.stats.totalCredits = completedTransactions
      .reduce((sum, t) => {
        const credits = t.credits > 0 ? t.credits : 0;
        return sum + credits;
      }, 0);
    
    this.stats.totalTransactions = this.transactions.length;
    
    this.stats.averageCredits = this.stats.totalCredits / Math.max(completedTransactions.length, 1);
    
    // Simular porcentajes de crecimiento
    this.stats.transactionsGrowth = 8.7;
    this.stats.creditsGrowth = 15.2;
  }

  // Getter methods actualizados
  getTotalCredits(): number {
    return this.stats.totalCredits;
  }

  getTotalTransactions(): number {
    return this.stats.totalTransactions;
  }

  getAverageCredits(): number {
    return this.stats.averageCredits;
  }

  getTransactionsGrowth(): number {
    return this.stats.transactionsGrowth;
  }

  getCreditsGrowth(): number {
    return this.stats.creditsGrowth;
  }

  // Filter methods actualizados
  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  get showAdvancedFilters(): boolean {
    return this.showFilters;
  }

  toggleFilterPanel(): void {
    this.toggleFilters();
  }

  refreshTransactions(): void {
    this.loadTransactions();
  }

  applyFilters(): void {
    let filtered = [...this.transactions];

    // Apply search filter
    if (this.filters.search) {
      const searchTerm = this.filters.search.toLowerCase();
      filtered = filtered.filter(transaction => 
        transaction.creditAccountId?.toLowerCase().includes(searchTerm) ||
        transaction.customerName?.toLowerCase().includes(searchTerm) ||
        transaction.customerEmail?.toLowerCase().includes(searchTerm) ||
        transaction.description?.toLowerCase().includes(searchTerm)
      );
    }

    // Apply type filter
    if (this.filters.type) {
      filtered = filtered.filter(transaction => transaction.type === this.filters.type);
    }

    // Apply payment method filter
    if (this.filters.paymentMethod) {
      filtered = filtered.filter(transaction => transaction.paymentMethod === this.filters.paymentMethod);
    }

    // Apply credit account filter
    if (this.filters.creditAccountId) {
      filtered = filtered.filter(transaction => 
        transaction.creditAccountId?.includes(this.filters.creditAccountId)
      );
    }

    // Apply date range filter
    if (this.filters.dateFrom) {
      const fromDate = new Date(this.filters.dateFrom);
      filtered = filtered.filter(transaction => transaction.date >= fromDate);
    }

    if (this.filters.dateTo) {
      const toDate = new Date(this.filters.dateTo);
      filtered = filtered.filter(transaction => transaction.date <= toDate);
    }

    // Apply credits range filter
    if (this.filters.minCredits !== null) {
      filtered = filtered.filter(transaction => Math.abs(transaction.credits) >= this.filters.minCredits!);
    }

    if (this.filters.maxCredits !== null) {
      filtered = filtered.filter(transaction => Math.abs(transaction.credits) <= this.filters.maxCredits!);
    }

    this.filteredTransactions = filtered;
    this.totalItems = filtered.length;
    this.currentPage = 1;
    this.applySorting();
  }

  clearFilters(): void {
    this.filters = {
      search: '',
      type: '',
      paymentMethod: '',
      dateFrom: '',
      dateTo: '',
      minCredits: null,
      maxCredits: null,
      creditAccountId: ''
    };
    this.applyFilters();
  }

  // Quick filter methods actualizados
  filterByToday(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    this.filters.dateFrom = today.toISOString().split('T')[0];
    this.filters.dateTo = today.toISOString().split('T')[0];
    this.applyFilters();
  }

  filterByWeek(): void {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    this.filters.dateFrom = weekAgo.toISOString().split('T')[0];
    this.filters.dateTo = today.toISOString().split('T')[0];
    this.applyFilters();
  }

  filterByMonth(): void {
    const today = new Date();
    const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
    this.filters.dateFrom = monthAgo.toISOString().split('T')[0];
    this.filters.dateTo = today.toISOString().split('T')[0];
    this.applyFilters();
  }

  filterByType(type: string): void {
    this.filters.type = type;
    this.applyFilters();
  }

  filterByPaymentMethod(method: string): void {
    this.filters.paymentMethod = method;
    this.applyFilters();
  }

  setDateFilter(period: string): void {
    switch (period) {
      case 'today':
        this.filterByToday();
        break;
      case 'week':
        this.filterByWeek();
        break;
      case 'month':
        this.filterByMonth();
        break;
      case 'year':
        const today = new Date();
        const yearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
        this.filters.dateFrom = yearAgo.toISOString().split('T')[0];
        this.filters.dateTo = today.toISOString().split('T')[0];
        this.applyFilters();
        break;
    }
  }

  // Sorting methods
  sort(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.applySorting();
  }

  sortBy(field: string): void {
    this.sort(field);
  }

  private applySorting(): void {
    this.filteredTransactions.sort((a, b) => {
      let aValue: any = this.getFieldValue(a, this.sortField);
      let bValue: any = this.getFieldValue(b, this.sortField);

      if (aValue instanceof Date && bValue instanceof Date) {
        aValue = aValue.getTime();
        bValue = bValue.getTime();
      } else if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) {
        return this.sortDirection === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return this.sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }

  private getFieldValue(obj: any, field: string): any {
    return field.split('.').reduce((o, key) => o && o[key], obj);
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) {
      return 'fas fa-sort';
    }
    return this.sortDirection === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down';
  }

  // Pagination methods (sin cambios)
  get paginatedTransactions(): Transaction[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredTransactions.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  get paginationPages(): number[] {
    const pages: number[] = [];
    const totalPages = this.totalPages;
    const currentPage = this.currentPage;
    
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);
    
    if (endPage - startPage < 4) {
      if (startPage === 1) {
        endPage = Math.min(totalPages, startPage + 4);
      } else if (endPage === totalPages) {
        startPage = Math.max(1, endPage - 4);
      }
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  onItemsPerPageChange(): void {
    this.currentPage = 1;
  }

  // Selection methods
  toggleTransactionSelection(transactionId: string): void {
    const index = this.selectedTransactions.indexOf(transactionId);
    if (index > -1) {
      this.selectedTransactions.splice(index, 1);
    } else {
      this.selectedTransactions.push(transactionId);
    }
  }

  isTransactionSelected(transactionId: string): boolean {
    return this.selectedTransactions.includes(transactionId);
  }

  selectAllTransactions(): void {
    if (this.selectedTransactions.length === this.paginatedTransactions.length) {
      this.selectedTransactions = [];
    } else {
      this.selectedTransactions = this.paginatedTransactions.map(t => t.id!);
    }
  }

  get allTransactionsSelected(): boolean {
    return this.paginatedTransactions.length > 0 && 
           this.selectedTransactions.length === this.paginatedTransactions.length;
  }

  get someTransactionsSelected(): boolean {
    return this.selectedTransactions.length > 0 && 
           this.selectedTransactions.length < this.paginatedTransactions.length;
  }

  // Export methods actualizados
  exportSelected(): void {
    if (this.selectedTransactions.length === 0) {
      alert('Please select transactions to export');
      return;
    }

    const selectedData = this.transactions.filter(t => 
      this.selectedTransactions.includes(t.id!)
    );

    const csvContent = this.generateCSV(selectedData);
    this.downloadCSV(csvContent, 'selected-transactions.csv');
  }

  exportAll(): void {
    const csvContent = this.generateCSV(this.filteredTransactions);
    this.downloadCSV(csvContent, 'all-transactions.csv');
  }

  private generateCSV(transactions: Transaction[]): string {
    const headers = [
      'Credit Account ID', 'Type', 'Payment Method', 'Credits', 
      'Date', 'Customer Name', 'Customer Email', 'Amount', 'Status', 'Description'
    ];

    const csvRows = [
      headers.join(','),
      ...transactions.map(t => [
        t.creditAccountId,
        t.type,
        `"${t.paymentMethod}"`,
        t.credits,
        t.date.toISOString(),
        `"${t.customerName || ''}"`,
        t.customerEmail || '',
        t.amount || 0,
        t.status || '',
        `"${t.description || ''}"`
      ].join(','))
    ];

    return csvRows.join('\n');
  }

  private downloadCSV(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  // Utility methods actualizados
  getTransactionTypeClass(type: string): string {
    return `type-${type}`;
  }

  getTransactionTypeIcon(type: string): string {
    switch (type?.toLowerCase()) {
      case 'purchase': return 'fas fa-shopping-cart';
      case 'refund': return 'fas fa-undo';
      case 'credit': return 'fas fa-gift';
      case 'adjustment': return 'fas fa-tools';
      default: return 'fas fa-circle';
    }
  }

  getStatusClass(status: string): string {
    return `status-${status}`;
  }

  getStatusIcon(status: string): string {
    switch (status?.toLowerCase()) {
      case 'completed': return 'fas fa-check-circle';
      case 'pending': return 'fas fa-clock';
      case 'failed': return 'fas fa-times-circle';
      case 'refunded': return 'fas fa-undo';
      default: return 'fas fa-circle';
    }
  }

  // Alternative method names for template compatibility
  getTypeClass(type: string): string {
    return this.getTransactionTypeClass(type);
  }

  getTypeIcon(type: string): string {
    return this.getTransactionTypeIcon(type);
  }

  getPaymentIcon(method: string): string {
    return this.getPaymentMethodIcon(method);
  }

  getPaymentMethodName(method: string): string {
    return method;
  }

  getCustomerAvatar(user?: string): string {
    const userName = user || 'Unknown';
    return `https://via.placeholder.com/45/667eea/ffffff?text=${userName.charAt(0).toUpperCase()}`;
  }

  getCustomerEmail(user?: string): string {
    if (!user) return 'unknown@email.com';
    return `${user.toLowerCase().replace(' ', '.')}@email.com`;
  }

  trackByTransactionId(index: number, transaction: Transaction): string {
    return transaction.id || transaction.creditAccountId;
  }

  getStartIndex(): number {
    return (this.currentPage - 1) * this.itemsPerPage;
  }

  getEndIndex(): number {
    const endIndex = this.getStartIndex() + this.itemsPerPage;
    return Math.min(endIndex, this.totalItems);
  }

  getVisiblePages(): number[] {
    return this.paginationPages;
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  formatCurrency(amount: number, currency: string = 'USD'): string {
    if (amount === undefined || amount === null || isNaN(amount)) {
      console.warn('Invalid amount value:', amount);
      return '$0.00';
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(this.getAbsoluteValue(amount));
  }

  formatCredits(credits: number): string {
    if (credits === undefined || credits === null || isNaN(credits)) {
      console.warn('Invalid credits value:', credits);
      return '0';
    }
    return new Intl.NumberFormat('en-US').format(credits);
  }

  getAbsoluteValue(value: number): number {
    return Math.abs(value);
  }

  // Transaction action methods
  viewTransaction(transaction: Transaction): void {
    // Implementation for viewing transaction details
  }

  downloadReceipt(transaction: Transaction): void {
    // Implementation for downloading receipt
  }

  processRefund(transaction: Transaction): void {
    if (transaction.type !== 'purchase') {
      alert('Can only refund purchase transactions');
      return;
    }

    if (confirm(`Are you sure you want to process a refund for ${transaction.creditAccountId}?`)) {
      // Implementation for processing refund
    }
  }

  refundTransaction(transaction: Transaction): void {
    this.processRefund(transaction);
  }

  exportToExcel(): void {
    this.exportAll();
  }

  exportToPDF(): void {
    // Implementation for PDF export
  }

  viewDetails(transaction: any): void {
    this.viewTransaction(transaction);
  }

  updatePagination(): void {
    // Kept for backward compatibility
  }
}
