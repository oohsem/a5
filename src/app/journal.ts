import { Injectable, signal } from '@angular/core';

export const styles = ['Lager', 'Pilsner', 'IPA', 'Pale Ale', 'Stout', 'Porter', 'Sour', 'Wheat', 'Other'] as const;

export interface Tasting {
  id: string;
  name: string;
  brewery: string;
  style: typeof styles[number];
  rating: number;
  date: string;
  notes: string;
  sample?: boolean;
}

const examples: Tasting[] = [
  { id: 'sample-1', name: 'Golden Hour', brewery: 'Switchyard Brewing', style: 'Pilsner', rating: 4.5, date: '2026-11-22', notes: 'Crisp and bright with a little lemon zest. A clean, dry finish.', sample: true },
  { id: 'sample-2', name: 'Night Shift', brewery: 'Hollow Oak Brewing', style: 'Stout', rating: 4, date: '2026-11-17', notes: 'Roasted coffee up front and a soft dark chocolate finish.', sample: true },
  { id: 'sample-3', name: 'Citrus Relay', brewery: 'Daymark Brewing', style: 'IPA', rating: 3.5, date: '2026-11-09', notes: 'Grapefruit peel, pine, and a lingering bitterness.', sample: true },
];

export function validRating(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= 5 && Number.isInteger(value * 10);
}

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
    && (entry.sample === undefined || typeof entry.sample === 'boolean');
}

@Injectable({ providedIn: 'root' })
export class Journal {
  readonly entries = signal<Tasting[]>([]);
  readonly ready = signal(false);
  readonly error = signal('');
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

  private async refresh() {
    const db = await this.database;
    this.entries.set(await new Promise<Tasting[]>((resolve, reject) => {
      const request = db.transaction('tastings').objectStore('tastings').getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }));
  }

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

  save(entry: Tasting) {
    return this.write(store => store.put(entry));
  }

  remove(id: string) {
    return this.write(store => store.delete(id));
  }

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
