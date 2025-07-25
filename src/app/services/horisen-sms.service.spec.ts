import { TestBed } from '@angular/core/testing';

import { HorisenSmsService } from './Logic/Sms/horisen-sms.service';

describe('HorisenSmsService', () => {
  let service: HorisenSmsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HorisenSmsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
