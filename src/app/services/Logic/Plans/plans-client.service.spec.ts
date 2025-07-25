import { TestBed } from '@angular/core/testing';

import { PlansClientService } from './plans-client.service';

describe('PlansClientService', () => {
  let service: PlansClientService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PlansClientService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
