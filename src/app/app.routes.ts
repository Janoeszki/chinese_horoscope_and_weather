import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'weather',
  },
  {
    path: 'weather',
    title: 'Weather | Chinese Horoscope & Weather',
    loadComponent: () => import('./weather/weather').then((m) => m.Weather),
  },
  {
    path: 'horoscope',
    title: 'Horoscope | Chinese Horoscope & Weather',
    loadComponent: () => import('./horoscope/horoscope').then((m) => m.Horoscope),
  },
  {
    path: '**',
    redirectTo: 'weather',
  },
];
