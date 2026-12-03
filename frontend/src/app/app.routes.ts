import { Routes } from '@angular/router';
import { Home } from './pages/home/home';

export const routes: Routes = [
  // A página inicial fica no bundle principal: é a primeira tela que a criança vê.
  { path: '', component: Home, title: 'Lumi — Energia do Brasil' },
  // As áreas são carregadas sob demanda, para não pesar a abertura do app.
  {
    path: ':area',
    loadComponent: () => import('./pages/em-breve/em-breve').then((m) => m.EmBreve),
    title: 'Lumi',
  },
  { path: '**', redirectTo: '' },
];
