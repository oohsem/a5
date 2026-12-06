import { Injectable, signal } from '@angular/core';
import { validPhoto } from './photo';

export const styles = ['Lager', 'Pilsner', 'IPA', 'Pale Ale', 'Stout', 'Porter', 'Sour', 'Wheat', 'Other'] as const;

// This is what one saved tasting looks like.
export interface Tasting {
  id: string;
  name: string;
  // Keep this storage key so old journal entries and backups still work.
  brewery: string;
  style: typeof styles[number];
  rating: number;
  date: string;
  notes: string;
  photo?: string;
  sample?: boolean;
}

// Give a new journal a few labeled examples so the pages have something to show.
const examples: Tasting[] = [
  { id: 'sample-1', name: 'Golden Hour', brewery: 'Switchyard Brewing', style: 'Pilsner', rating: 4.5, date: '2026-11-22', notes: 'Crisp and bright with a little lemon zest. A clean, dry finish.', sample: true },
  { id: 'sample-2', name: 'Night Shift', brewery: 'Hollow Oak Brewing', style: 'Stout', rating: 4, date: '2026-11-17', notes: 'Roasted coffee up front and a soft dark chocolate finish.', sample: true },
  { id: 'sample-3', name: 'Citrus Relay', brewery: 'Daymark Brewing', style: 'IPA', rating: 3.5, date: '2026-11-09', notes: 'Grapefruit peel, pine, and a lingering bitterness.', sample: true },
];

export function validRating(value: unknown): value is number {
  // A rating in tenths becomes a whole number when multiplied by 10.
  return typeof value === 'number' && value >= 0 && value <= 5 && Number.isInteger(value * 10);
}

// Use the same record checks for form entries and imported backups.
export function validTasting(value: unknown): value is Tasting {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<Tasting>;
  return typeof entry.id === 'string' && entry.id.length > 0
    && typeof entry.name === 'string' && entry.name.trim().length > 0 && entry.name.length <= 80
    && typeof entry.brewery === 'string' && entry.brewery.trim().length > 0 && entry.brewery.length <= 80
    && styles.some(style => style === entry.style)
    && validRating(entry.rating)
    && typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)
    && !Number.isNaN(Date.parse(entry.date)) && new Date(entry.date).toISOString().slice(0, 10) === entry.date
    && typeof entry.notes === 'string' && entry.notes.length <= 500
    && (entry.photo === undefined || validPhoto(entry.photo))
    && (entry.sample === undefined || typeof entry.sample === 'boolean');
}

@Injectable({ providedIn: 'root' })
export class Journal {
  readonly entries = signal<Tasting[]>([]);
  readonly ready = signal(false);
  readonly error = signal('');
  // Open the browser database once. Create the store and add examples on the first open.
  private readonly database = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('tap-notes', 1);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore('tastings', { keyPath: 'id' });
      for (const example of examples) store.add(example);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Database upgrade blocked'));
  });

  constructor() {
    void this.refresh().then(() => this.ready.set(true)).catch(() => {
      this.error.set('Your journal storage could not be opened. Check your browser storage settings and reload.');
    });
  }

  // Load the saved records into the signal that the pages read from.
  private async refresh() {
    const db = await this.database;
    this.entries.set(await new Promise<Tasting[]>((resolve, reject) => {
      const request = db.transaction('tastings').objectStore('tastings').getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }));
  }

  // Wait for the whole write to finish before refreshing what the user sees.
  private async write(change: (store: IDBObjectStore) => void) {
    const db = await this.database;
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('tastings', 'readwrite');
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);
      change(transaction.objectStore('tastings'));
    });
    await this.refresh();
  }

  // IndexedDB put adds a new ID or replaces the entry with an existing ID.
  save(entry: Tasting) {
    return this.write(store => store.put(entry));
  }

  remove(id: string) {
    return this.write(store => store.delete(id));
  }

  // Only add missing IDs from a backup so it cannot overwrite current entries.
  merge(entries: Tasting[]) {
    return this.write(store => {
      for (const entry of entries) {
        const existing = store.get(entry.id);
        existing.onsuccess = () => {
          if (!existing.result) store.add(entry);
        };
      }
    });
  }
}
