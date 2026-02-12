import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DemoDataService {

  // Usuarios de demo
  private demoUsers = [
    {
      userId: 1,
      username: 'Usuario Demo',
      email: 'demo@usuario.com',
      password: 'demo123',
      role: 'USER',
      accountValidated: 'APPROVED',
      credits: 500,
      phone: '+1234567890',
      company: 'Demo Company Inc.',
      token: 'demo-jwt-token-user'
    },
    {
      userId: 2,
      username: 'Admin Demo',
      email: 'admin@demo.com',
      password: 'admin123',
      role: 'ADMIN',
      accountValidated: 'APPROVED',
      credits: 10000,
      phone: '+0987654321',
      company: 'Demo Admin Corp.',
      token: 'demo-jwt-token-admin'
    }
  ];

  // Contactos de demo
  private demoContacts = [
    { id: 1, userId: 1, name: 'Juan Pérez', phoneNumber: '+34611222333', email: 'juan@example.com', groupId: 1, createdAt: new Date('2026-01-15') },
    { id: 2, userId: 1, name: 'María García', phoneNumber: '+34622333444', email: 'maria@example.com', groupId: 1, createdAt: new Date('2026-01-16') },
    { id: 3, userId: 1, name: 'Carlos López', phoneNumber: '+34633444555', email: 'carlos@example.com', groupId: 2, createdAt: new Date('2026-01-17') },
    { id: 4, userId: 1, name: 'Ana Martínez', phoneNumber: '+34644555666', email: 'ana@example.com', groupId: 1, createdAt: new Date('2026-01-18') },
    { id: 5, userId: 1, name: 'Pedro Sánchez', phoneNumber: '+34655666777', email: 'pedro@example.com', groupId: 2, createdAt: new Date('2026-01-19') },
    { id: 6, userId: 1, name: 'Laura Fernández', phoneNumber: '+34666777888', email: 'laura@example.com', groupId: 3, createdAt: new Date('2026-01-20') },
    { id: 7, userId: 1, name: 'Roberto Díaz', phoneNumber: '+34677888999', email: 'roberto@example.com', groupId: 1, createdAt: new Date('2026-01-21') },
    { id: 8, userId: 1, name: 'Sofia Ruiz', phoneNumber: '+34688999000', email: 'sofia@example.com', groupId: 2, createdAt: new Date('2026-01-22') }
  ];

  // Grupos de contactos
  private demoGroups = [
    { id: 1, userId: 1, name: 'Clientes VIP', description: 'Clientes principales', contactCount: 4, createdAt: new Date('2026-01-10') },
    { id: 2, userId: 1, name: 'Prospectos', description: 'Clientes potenciales', contactCount: 3, createdAt: new Date('2026-01-11') },
    { id: 3, userId: 1, name: 'Equipo', description: 'Miembros del equipo', contactCount: 1, createdAt: new Date('2026-01-12') }
  ];

  // Mensajes enviados (demo)
  private demoMessages = [
    {
      id: 1,
      userId: 1,
      recipients: ['+34611222333', '+34622333444'],
      message: 'Bienvenido a nuestra plataforma de SMS. ¡Gracias por confiar en nosotros!',
      status: 'SENT',
      sentAt: new Date('2026-02-08 10:30:00'),
      credits: 2,
      type: 'PROMOTIONAL'
    },
    {
      id: 2,
      userId: 1,
      recipients: ['+34633444555'],
      message: 'Su pedido #12345 ha sido enviado y llegará mañana.',
      status: 'DELIVERED',
      sentAt: new Date('2026-02-08 14:15:00'),
      credits: 1,
      type: 'TRANSACTIONAL'
    },
    {
      id: 3,
      userId: 1,
      recipients: ['+34644555666', '+34655666777'],
      message: 'Recordatorio: Tiene una cita programada para mañana a las 10:00 AM',
      status: 'DELIVERED',
      sentAt: new Date('2026-02-09 09:00:00'),
      credits: 2,
      type: 'REMINDER'
    }
  ];

  // Mensajes programados
  private demoScheduledMessages = [
    {
      id: 1,
      userId: 1,
      recipients: ['+34666777888'],
      message: 'Oferta especial: 20% de descuento este fin de semana',
      scheduledFor: new Date('2026-02-15 10:00:00'),
      status: 'PENDING',
      credits: 1
    },
    {
      id: 2,
      userId: 1,
      recipients: ['+34677888999', '+34688999000'],
      message: 'Recordatorio: Reunión mensual el próximo lunes',
      scheduledFor: new Date('2026-02-17 09:00:00'),
      status: 'PENDING',
      credits: 2
    }
  ];

  // Planes disponibles
  private demoPlans = [
    {
      id: 1,
      name: 'Plan Básico',
      description: 'Perfecto para empezar',
      credits: 100,
      price: 10.00,
      validityDays: 30,
      features: ['100 SMS', 'Soporte por email', 'Reportes básicos']
    },
    {
      id: 2,
      name: 'Plan Profesional',
      description: 'Para negocios en crecimiento',
      credits: 500,
      price: 45.00,
      validityDays: 30,
      features: ['500 SMS', 'Soporte prioritario', 'Reportes avanzados', 'API access']
    },
    {
      id: 3,
      name: 'Plan Empresarial',
      description: 'Para grandes volúmenes',
      credits: 2000,
      price: 150.00,
      validityDays: 30,
      features: ['2000 SMS', 'Soporte 24/7', 'Reportes personalizados', 'API access', 'Gestor de cuenta dedicado']
    }
  ];

  // Transacciones
  private demoTransactions = [
    {
      id: 1,
      userId: 1,
      type: 'PURCHASE',
      amount: 45.00,
      credits: 500,
      status: 'COMPLETED',
      description: 'Compra de Plan Profesional',
      date: new Date('2026-01-20 15:30:00'),
      paymentMethod: 'Credit Card'
    },
    {
      id: 2,
      userId: 1,
      type: 'USAGE',
      amount: 0,
      credits: -2,
      status: 'COMPLETED',
      description: 'Envío de SMS masivo',
      date: new Date('2026-02-08 10:30:00')
    },
    {
      id: 3,
      userId: 1,
      type: 'USAGE',
      amount: 0,
      credits: -1,
      status: 'COMPLETED',
      description: 'Envío de SMS individual',
      date: new Date('2026-02-08 14:15:00')
    }
  ];

  // Reportes/Estadísticas
  private demoStatistics = {
    totalSent: 45,
    totalDelivered: 42,
    totalFailed: 3,
    totalCreditsUsed: 48,
    totalCreditsRemaining: 452,
    last7Days: [
      { date: '2026-02-03', sent: 5, delivered: 5, failed: 0 },
      { date: '2026-02-04', sent: 8, delivered: 7, failed: 1 },
      { date: '2026-02-05', sent: 12, delivered: 11, failed: 1 },
      { date: '2026-02-06', sent: 6, delivered: 6, failed: 0 },
      { date: '2026-02-07', sent: 7, delivered: 7, failed: 0 },
      { date: '2026-02-08', sent: 4, delivered: 3, failed: 1 },
      { date: '2026-02-09', sent: 3, delivered: 3, failed: 0 }
    ]
  };

  // Datos de perfil
  private demoProfile = {
    userId: 1,
    username: 'Usuario Demo',
    email: 'demo@usuario.com',
    phone: '+1234567890',
    company: 'Demo Company Inc.',
    address: {
      street: 'Calle Principal 123',
      city: 'Madrid',
      state: 'Madrid',
      zipCode: '28001',
      country: 'España'
    },
    billingAddress: {
      street: 'Calle Principal 123',
      city: 'Madrid',
      state: 'Madrid',
      zipCode: '28001',
      country: 'España'
    },
    credits: 500,
    accountValidated: 'APPROVED',
    createdAt: new Date('2025-12-01')
  };

  constructor() { }

  // Métodos para obtener datos
  getUsers() {
    return [...this.demoUsers];
  }

  getUser(email: string, password: string) {
    return this.demoUsers.find(u => u.email === email && u.password === password);
  }

  getUserById(id: number) {
    return this.demoUsers.find(u => u.userId === id);
  }

  getContacts(userId: number) {
    return this.demoContacts.filter(c => c.userId === userId);
  }

  getGroups(userId: number) {
    return this.demoGroups.filter(g => g.userId === userId);
  }

  getMessages(userId: number) {
    return this.demoMessages.filter(m => m.userId === userId);
  }

  getScheduledMessages(userId: number) {
    return this.demoScheduledMessages.filter(m => m.userId === userId);
  }

  getPlans() {
    return [...this.demoPlans];
  }

  getTransactions(userId: number) {
    return this.demoTransactions.filter(t => t.userId === userId);
  }

  getStatistics(userId: number) {
    return { ...this.demoStatistics };
  }

  getProfile(userId: number) {
    if (userId === 1) {
      return { ...this.demoProfile };
    }
    return null;
  }

  // Métodos para "modificar" datos (solo en memoria)
  addContact(userId: number, contact: any) {
    const newContact = {
      id: Math.max(...this.demoContacts.map(c => c.id)) + 1,
      userId,
      ...contact,
      createdAt: new Date()
    };
    this.demoContacts.push(newContact);
    return newContact;
  }

  addGroup(userId: number, group: any) {
    const newGroup = {
      id: Math.max(...this.demoGroups.map(g => g.id)) + 1,
      userId,
      ...group,
      contactCount: 0,
      createdAt: new Date()
    };
    this.demoGroups.push(newGroup);
    return newGroup;
  }

  sendMessage(userId: number, message: any) {
    const newMessage = {
      id: Math.max(...this.demoMessages.map(m => m.id)) + 1,
      userId,
      ...message,
      status: 'SENT',
      sentAt: new Date(),
      credits: message.recipients.length
    };
    this.demoMessages.push(newMessage);
    
    // Simular uso de créditos
    const user = this.demoUsers.find(u => u.userId === userId);
    if (user) {
      user.credits -= message.recipients.length;
    }
    
    return newMessage;
  }

  scheduleMessage(userId: number, message: any) {
    const newScheduledMessage = {
      id: Math.max(...this.demoScheduledMessages.map(m => m.id)) + 1,
      userId,
      ...message,
      status: 'PENDING'
    };
    this.demoScheduledMessages.push(newScheduledMessage);
    return newScheduledMessage;
  }

  updateProfile(userId: number, updates: any) {
    if (userId === 1) {
      Object.assign(this.demoProfile, updates);
      return this.demoProfile;
    }
    return null;
  }

  purchasePlan(userId: number, planId: number) {
    const plan = this.demoPlans.find(p => p.id === planId);
    if (!plan) return null;

    const user = this.demoUsers.find(u => u.userId === userId);
    if (!user) return null;

    // Agregar créditos
    user.credits += plan.credits;

    // Registrar transacción
    const transaction = {
      id: Math.max(...this.demoTransactions.map(t => t.id)) + 1,
      userId,
      type: 'PURCHASE',
      amount: plan.price,
      credits: plan.credits,
      status: 'COMPLETED',
      description: `Compra de ${plan.name}`,
      date: new Date(),
      paymentMethod: 'Credit Card (Demo)'
    };
    this.demoTransactions.push(transaction);

    return transaction;
  }
}
