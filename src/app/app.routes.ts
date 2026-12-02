import { Routes } from '@angular/router';
import { Collection } from './collection';
import { Editor } from './editor';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: Collection, title: 'Journal | Tap Notes' },
  { path: 'leaderboard', component: Collection, data: { ranked: true }, title: 'Leaderboard | Tap Notes' },
  { path: 'new', component: Editor, title: 'Log a tasting | Tap Notes' },
  { path: 'edit/:id', component: Editor, title: 'Edit tasting | Tap Notes' },
  { path: '**', redirectTo: '' },
];
