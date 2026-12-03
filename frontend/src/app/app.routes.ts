import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { EmBreve } from './pages/em-breve/em-breve';

export const routes: Routes = [
  { path: '', component: Home, title: 'Lumi — Energia do Brasil' },
  { path: ':area', component: EmBreve, title: 'Lumi' },
  { path: '**', redirectTo: '' },
];
