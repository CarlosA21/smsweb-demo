// Demo Data Service Spec
import { TestBed } from '@angular/core/testing';
import { DemoDataService } from './demo-data.service';

describe('DemoDataService', () => {
  let service: DemoDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DemoDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return demo users', () => {
    const users = service.getUsers();
    expect(users.length).toBe(2);
    expect(users[0].email).toBe('demo@usuario.com');
    expect(users[1].email).toBe('admin@demo.com');
  });

  it('should authenticate demo user', () => {
    const user = service.getUser('demo@usuario.com', 'demo123');
    expect(user).toBeTruthy();
    expect(user?.username).toBe('Usuario Demo');
    expect(user?.role).toBe('USER');
  });

  it('should authenticate admin user', () => {
    const user = service.getUser('admin@demo.com', 'admin123');
    expect(user).toBeTruthy();
    expect(user?.username).toBe('Admin Demo');
    expect(user?.role).toBe('ADMIN');
  });

  it('should return null for invalid credentials', () => {
    const user = service.getUser('invalid@email.com', 'wrongpass');
    expect(user).toBeUndefined();
  });

  it('should return demo contacts', () => {
    const contacts = service.getContacts(1);
    expect(contacts.length).toBe(8);
  });

  it('should return demo groups', () => {
    const groups = service.getGroups(1);
    expect(groups.length).toBe(3);
  });

  it('should return demo messages', () => {
    const messages = service.getMessages(1);
    expect(messages.length).toBe(3);
  });

  it('should return demo scheduled messages', () => {
    const scheduled = service.getScheduledMessages(1);
    expect(scheduled.length).toBe(2);
  });

  it('should return demo plans', () => {
    const plans = service.getPlans();
    expect(plans.length).toBe(3);
    expect(plans[0].name).toBe('Plan Básico');
    expect(plans[1].name).toBe('Plan Profesional');
    expect(plans[2].name).toBe('Plan Empresarial');
  });

  it('should return demo transactions', () => {
    const transactions = service.getTransactions(1);
    expect(transactions.length).toBe(3);
  });

  it('should return demo statistics', () => {
    const stats = service.getStatistics(1);
    expect(stats.totalSent).toBe(45);
    expect(stats.totalDelivered).toBe(42);
    expect(stats.totalFailed).toBe(3);
  });

  it('should add a new contact', () => {
    const newContact = {
      name: 'Test Contact',
      phoneNumber: '+34699999999',
      email: 'test@example.com',
      groupId: 1
    };
    
    const result = service.addContact(1, newContact);
    expect(result).toBeTruthy();
    expect(result.name).toBe('Test Contact');
    expect(result.userId).toBe(1);
  });

  it('should send a message and deduct credits', () => {
    const message = {
      recipients: ['+34611222333', '+34622333444'],
      message: 'Test message',
      type: 'PROMOTIONAL'
    };
    
    const user = service.getUserById(1);
    const initialCredits = user?.credits || 0;
    
    const result = service.sendMessage(1, message);
    expect(result).toBeTruthy();
    expect(result.status).toBe('SENT');
    
    const updatedUser = service.getUserById(1);
    expect(updatedUser?.credits).toBe(initialCredits - 2);
  });

  it('should purchase a plan and add credits', () => {
    const user = service.getUserById(1);
    const initialCredits = user?.credits || 0;
    
    const transaction = service.purchasePlan(1, 2); // Plan Profesional
    expect(transaction).toBeTruthy();
    expect(transaction?.credits).toBe(500);
    
    const updatedUser = service.getUserById(1);
    expect(updatedUser?.credits).toBe(initialCredits + 500);
  });
});
