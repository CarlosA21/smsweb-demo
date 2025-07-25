import { TestBed } from '@angular/core/testing';

import { GoogleContactsServiceService } from './google-contacts-service.service';

describe('GoogleContactsServiceService', () => {
  let service: GoogleContactsServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GoogleContactsServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
