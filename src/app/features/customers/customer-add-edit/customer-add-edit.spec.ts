import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerAddEdit } from './customer-add-edit';

describe('CustomerAddEdit', () => {
  let component: CustomerAddEdit;
  let fixture: ComponentFixture<CustomerAddEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerAddEdit]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerAddEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
