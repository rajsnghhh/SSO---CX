import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerifyCompany } from './verify-company';

describe('VerifyCompany', () => {
  let component: VerifyCompany;
  let fixture: ComponentFixture<VerifyCompany>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerifyCompany]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerifyCompany);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
