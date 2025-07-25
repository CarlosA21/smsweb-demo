import { TestBed } from '@angular/core/testing';

import { MaindashinfoService } from './maindashinfo.service';

describe('MaindashinfoService', () => {
  let service: MaindashinfoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MaindashinfoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
