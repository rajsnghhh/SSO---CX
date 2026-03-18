import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerSubscribedProducts } from './customer-subscribed-products';

describe('CustomerSubscribedProducts', () => {
  let component: CustomerSubscribedProducts;
  let fixture: ComponentFixture<CustomerSubscribedProducts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerSubscribedProducts]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerSubscribedProducts);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
