import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/vault-page/vault-page').then((m) => m.VaultPageComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
