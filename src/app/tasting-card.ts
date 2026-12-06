import { DatePipe } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Tasting } from './journal';

@Component({
  selector: 'app-tasting-card',
  imports: [DatePipe, RouterLink],
  template: `
    <article class="tasting-card" [class.portrait-card]="portraitPhoto() === tasting().photo">
      <div class="card-details">
        <div class="card-top">
          <span class="style-tag">{{ tasting().style }}</span>
          <span class="score"><span aria-hidden="true">★</span> {{ tasting().rating.toFixed(1) }}<span class="sr-only"> out of 5</span></span>
        </div>
        <h3><a [routerLink]="['/edit', tasting().id]">{{ tasting().name }}</a></h3>
        <p class="tasting-place">{{ tasting().brewery }}</p>
        @if (tasting().notes) { <p class="note">{{ tasting().notes }}</p> }
        <footer><time [attr.datetime]="tasting().date">{{ tasting().date | date:'MMM d, y':'UTC' }}</time>
          @if (tasting().sample) { <span>Sample entry</span> }
        </footer>
      </div>
      @if (tasting().photo; as photo) {
        <img #beerPhoto class="tasting-photo" [src]="photo" [alt]="'Photo of ' + tasting().name"
          loading="lazy" decoding="async" (load)="positionPhoto(beerPhoto, photo)">
      }
    </article>
  `,
})
export class TastingCard {
  // Both pages pass one tasting into each card, so the display stays consistent.
  readonly tasting = input.required<Tasting>();
  readonly portraitPhoto = signal<string | null>(null);

  // Use the loaded photo dimensions so this also works for older entries and backups.
  positionPhoto(image: HTMLImageElement, photo: string) {
    this.portraitPhoto.set(image.naturalHeight > image.naturalWidth ? photo : null);
  }
}
