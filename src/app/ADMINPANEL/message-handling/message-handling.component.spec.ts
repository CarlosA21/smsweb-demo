import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageHandlingComponent } from './message-handling.component';

describe('MessageHandlingComponent', () => {
  let component: MessageHandlingComponent;
  let fixture: ComponentFixture<MessageHandlingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MessageHandlingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MessageHandlingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
