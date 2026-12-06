import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'weather',
  },
  {
    path: 'weather',
    title: 'Weather | Storms & Dragons',
    loadComponent: () => import('./weather/weather').then((m) => m.Weather),
  },
  {
    path: 'horoscope',
    title: 'Horoscope | Storms & Dragons',
    loadComponent: () => import('./horoscope/horoscope').then((m) => m.Horoscope),
  },
  {
    path: '**',
    redirectTo: 'weather',
  },
];
