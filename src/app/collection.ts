import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Journal, styles, validTasting } from './journal';
import { TastingCard } from './tasting-card';

@Component({
  imports: [FormsModule, RouterLink, TastingCard],
  templateUrl: './collection.html',
})
export class Collection {
  readonly journal = inject(Journal);
  // The route tells this component whether to show the journal or the leaderboard.
  readonly ranked = inject(ActivatedRoute).snapshot.data['ranked'] === true;
  readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');
  readonly styles = styles;
  readonly query = signal('');
  readonly selectedStyle = signal('');
  readonly sort = signal(this.ranked ? 'rating' : 'recent');
  readonly message = signal('');
  readonly busy = signal(false);
  // These summary numbers use the whole journal, even when a filter is active.
  readonly average = computed(() => {
    const entries = this.journal.entries();
    return entries.length ? (entries.reduce((total, entry) => total + entry.rating, 0) / entries.length).toFixed(1) : '—';
  });
  readonly styleCount = computed(() => new Set(this.journal.entries().map(entry => entry.style)).size);
  // Recalculate the list whenever the entries, search, style, or sort order changes.
  readonly results = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.journal.entries().filter(entry =>
      (!this.selectedStyle() || entry.style === this.selectedStyle())
      && [entry.name, entry.brewery, entry.style, entry.notes].some(text => text.toLowerCase().includes(query)),
    // Apply the rating sort if selected, then use date, name, and ID as tie-breakers.
    ).sort((a, b) =>
      (this.sort() === 'rating' ? b.rating - a.rating : 0)
      || b.date.localeCompare(a.date) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
    );
  });

  // Move keyboard focus to the page heading when the route opens.
  ngAfterViewInit() {
    this.heading().nativeElement.focus({ preventScroll: true });
  }

  // Turn the entries into a downloadable JSON file with a version number.
  exportJournal() {
    const backup = { version: 1, tastings: this.journal.entries() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tap-notes-backup.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.message.set('Backup downloaded.');
  }

  async importJournal(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    // Reset the picker so choosing the same file again still triggers an import.
    input.value = '';
    if (!file) return;
    this.busy.set(true);
    try {
      // Check the file size, version, and every record before writing anything to storage.
      if (file.size > 5_000_000) throw new Error('Oversized backup');
      const data = JSON.parse(await file.text());
      if (data?.version !== 1 || !Array.isArray(data.tastings) || !data.tastings.every(validTasting)) {
        throw new Error('Invalid backup');
      }
      try {
        await this.journal.merge(data.tastings);
        this.message.set('Backup imported. Existing entries were kept.');
      } catch {
        this.message.set('The backup could not be saved. Check your browser storage and try again.');
      }
    } catch {
      this.message.set('Choose a valid Tap Notes JSON backup under 5 MB.');
    } finally {
      this.busy.set(false);
    }
  }
}
