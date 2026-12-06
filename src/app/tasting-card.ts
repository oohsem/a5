import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Tasting } from './journal';

@Component({
  selector: 'app-tasting-card',
  imports: [DatePipe, RouterLink],
  template: `
    <article class="tasting-card">
      <div class="card-top">
        <span class="style-tag">{{ tasting().style }}</span>
        <span class="score"><span aria-hidden="true">★</span> {{ tasting().rating.toFixed(1) }}<span class="sr-only"> out of 5</span></span>
      </div>
      <h3><a [routerLink]="['/edit', tasting().id]">{{ tasting().name }}</a></h3>
      <p class="tasting-place">{{ tasting().brewery }}</p>
      @if (tasting().photo; as photo) {
        <img class="tasting-photo" [src]="photo" [alt]="'Photo of ' + tasting().name" loading="lazy" decoding="async">
      }
      @if (tasting().notes) { <p class="note">{{ tasting().notes }}</p> }
      <footer><time [attr.datetime]="tasting().date">{{ tasting().date | date:'MMM d, y':'UTC' }}</time>
        @if (tasting().sample) { <span>Sample entry</span> }
      </footer>
    </article>
  `,
})
export class TastingCard {
  // Both pages pass one tasting into each card, so the display stays consistent.
  readonly tasting = input.required<Tasting>();
}
