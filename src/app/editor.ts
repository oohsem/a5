import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Journal, Tasting, styles, validRating, validTasting } from './journal';
import { photoTypes, preparePhoto } from './photo';

@Component({
  imports: [FormsModule, RouterLink],
  templateUrl: './editor.html',
})
export class Editor {
  readonly journal = inject(Journal);
  private readonly router = inject(Router);
  // A new tasting has no ID in the URL. An edit uses it to look up the saved entry.
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  readonly styles = styles;
  readonly existing = computed(() => this.journal.entries().find(entry => entry.id === this.id));
  // Undefined keeps the stored photo, and null means the user removed it.
  private readonly photoChange = signal<string | null | undefined>(undefined);
  readonly photo = computed(() => {
    const change = this.photoChange();
    return change === undefined ? this.existing()?.photo : change;
  });
  readonly photoTypes = photoTypes;
  readonly preparingPhoto = signal(false);
  readonly photoError = signal('');
  readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly confirming = signal(false);
  readonly cancelDelete = viewChild<ElementRef<HTMLButtonElement>>('cancelDelete');
  readonly deleteButton = viewChild<ElementRef<HTMLButtonElement>>('deleteButton');
  // Use the local date for the date picker so UTC cannot shift it to a different day.
  readonly today = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

  ngAfterViewInit() {
    this.heading().nativeElement.focus({ preventScroll: true });
  }

  confirmDelete(confirming: boolean) {
    this.confirming.set(confirming);
    // Wait for the confirmation controls to show or hide before moving focus.
    requestAnimationFrame(() => (confirming ? this.cancelDelete() : this.deleteButton())?.nativeElement.focus());
  }

  async choosePhoto(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.preparingPhoto() || this.busy()) return;

    this.preparingPhoto.set(true);
    this.photoError.set('');
    try {
      this.photoChange.set(await preparePhoto(file));
    } catch {
      this.photoError.set('Could not use that photo. Choose a JPEG, PNG, or WebP file up to 15 MB.');
    } finally {
      this.preparingPhoto.set(false);
    }
  }

  removePhoto() {
    this.photoChange.set(null);
    this.photoError.set('');
  }

  async save(form: NgForm) {
    if (this.busy() || this.preparingPhoto()) return;
    // Check the rating first so an invalid score gets a specific error message.
    const rating = form.value.rating;
    if (!validRating(rating)) {
      this.error.set('Enter a rating from 0 to 5 with up to one decimal place, such as 4.2.');
      return;
    }
    const validationMessage = 'Enter a beer name, brewery, style, and a valid tasting date no later than today.';
    if (form.invalid) {
      this.error.set(validationMessage);
      return;
    }
    // Keep the original ID for an edit and generate one for a new tasting.
    const entry: Tasting = {
      id: this.id ?? crypto.randomUUID(),
      name: form.value.name.trim(),
      brewery: form.value.brewery.trim(),
      style: form.value.style,
      rating,
      date: form.value.date,
      notes: form.value.notes.trim(),
      photo: this.photo() ?? undefined,
      sample: this.existing()?.sample ?? false,
    };
    if (!validTasting(entry) || entry.date > this.today) {
      this.error.set(validationMessage);
      return;
    }
    await this.finish(() => this.journal.save(entry));
  }

  async remove() {
    if (!this.id || this.busy()) return;
    const id = this.id;
    await this.finish(() => this.journal.remove(id));
  }

  // Share the save/delete feedback and return to the journal after the change is saved.
  private async finish(action: () => Promise<void>) {
    this.busy.set(true);
    this.error.set('');
    try {
      await action();
      await this.router.navigateByUrl('/');
    } catch {
      this.error.set('The change could not be saved. Check your browser storage and try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
