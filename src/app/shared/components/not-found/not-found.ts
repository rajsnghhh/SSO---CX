import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  templateUrl: './not-found.html',
  styleUrl: './not-found.scss',
})
export class NotFound {
  @Input() title = '404 – Page not found';
  @Input() subtitle = 'The page you are looking for does not exist or was moved.';
  @Input() ctaLabel = 'Go to main page';
  // @Input() ctaLink: any[] | string = ['/auth/verify-company'];
  @Input() ctaLink: any[] | string = ['/auth/login'];

}
