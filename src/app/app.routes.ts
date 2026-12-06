import { Routes } from '@angular/router';
import { Collection } from './collection';
import { Editor } from './editor';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: Collection, title: 'Journal | Tap Notes' },
  // Reuse the journal page for the leaderboard. The ranked flag changes the layout and sort order.
  { path: 'leaderboard', component: Collection, data: { ranked: true }, title: 'Leaderboard | Tap Notes' },
  { path: 'new', component: Editor, title: 'Log a tasting | Tap Notes' },
  // The ID in this URL tells the editor which tasting to load.
  { path: 'edit/:id', component: Editor, title: 'Edit tasting | Tap Notes' },
  // Send unknown URLs back to the journal.
  { path: '**', redirectTo: '' },
];
