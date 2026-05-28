import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'anagrafici',
    loadComponent: () => import('./features/anagrafici/anagrafici-dashboard/anagrafici-dashboard.component').then(m => m.AnagraficiDashboardComponent)
  },
  {
    path: 'anagrafici/clienti',
    loadComponent: () => import('./features/anagrafici/clienti-list/clienti-list.component').then(m => m.ClientiListComponent)
  },
  {
    path: 'anagrafici/clienti/nuovo',
    loadComponent: () => import('./features/anagrafici/clienti-form/clienti-form.component').then(m => m.ClientiFormComponent)
  },
  {
    path: 'anagrafici/clienti/:id/modifica',
    loadComponent: () => import('./features/anagrafici/clienti-form/clienti-form.component').then(m => m.ClientiFormComponent)
  },
  {
    path: 'anagrafici/clienti/:id',
    loadComponent: () => import('./features/anagrafici/clienti-detail/clienti-detail.component').then(m => m.ClientiDetailComponent)
  },
  {
    path: 'anagrafici/personale',
    loadComponent: () => import('./features/anagrafici/personale-list/personale-list.component').then(m => m.PersonaleListComponent)
  },
  {
    path: 'anagrafici/personale/nuovo',
    loadComponent: () => import('./features/anagrafici/personale-form/personale-form.component').then(m => m.PersonaleFormComponent)
  },
  {
    path: 'anagrafici/personale/:id/modifica',
    loadComponent: () => import('./features/anagrafici/personale-form/personale-form.component').then(m => m.PersonaleFormComponent)
  },
  {
    path: 'anagrafici/personale/:id',
    loadComponent: () => import('./features/anagrafici/personale-detail/personale-detail.component').then(m => m.PersonaleDetailComponent)
  },
  {
    path: 'anagrafici/tipologie',
    loadComponent: () => import('./features/anagrafici/tipologie-dashboard/tipologie-dashboard.component').then(m => m.TipologieDashboardComponent)
  },
  {
    path: 'anagrafici/tipologie/:tipo/nuovo',
    loadComponent: () => import('./features/anagrafici/tipologie-form/tipologie-form.component').then(m => m.TipologieFormComponent)
  },
  {
    path: 'anagrafici/tipologie/:tipo/:id/modifica',
    loadComponent: () => import('./features/anagrafici/tipologie-form/tipologie-form.component').then(m => m.TipologieFormComponent)
  },
  {
    path: 'anagrafici/tipologie/:tipo/:id',
    loadComponent: () => import('./features/anagrafici/tipologie-detail/tipologie-detail.component').then(m => m.TipologieDetailComponent)
  },
  {
    path: 'anagrafici/tipologie/:tipo',
    loadComponent: () => import('./features/anagrafici/tipologie-list/tipologie-list.component').then(m => m.TipologieListComponent)
  },

  {
    path: 'richieste',
    loadComponent: () => import('./features/richieste/richieste-dashboard/richieste-dashboard.component').then(m => m.RichiesteDashboardComponent)
  },
  {
    path: 'richieste/matrimonio',
    loadComponent: () => import('./features/richieste/richieste-matrimonio-list/richieste-matrimonio-list.component').then(m => m.RichiesteMatrimonioListComponent)
  },
  {
    path: 'richieste/matrimonio/nuovo',
    loadComponent: () => import('./features/richieste/richieste-matrimonio-form/richieste-matrimonio-form.component').then(m => m.RichiesteMatrimonioFormComponent)
  },
  {
    path: 'richieste/matrimonio/:id/modifica',
    loadComponent: () => import('./features/richieste/richieste-matrimonio-form/richieste-matrimonio-form.component').then(m => m.RichiesteMatrimonioFormComponent)
  },
  {
    path: 'richieste/matrimonio/:id',
    loadComponent: () => import('./features/richieste/richieste-matrimonio-detail/richieste-matrimonio-detail.component').then(m => m.RichiesteMatrimonioDetailComponent)
  },

  {
    path: 'funnel',
    loadComponent: () => import('./features/funnel/funnel-dashboard/funnel-dashboard.component').then(m => m.FunnelDashboardComponent)
  },
  {
    path: 'funnel/gestione',
    loadComponent: () => import('./features/funnel/funnel-list/funnel-list.component').then(m => m.FunnelListComponent)
  },
  {
    path: 'funnel/gestione/nuovo',
    loadComponent: () => import('./features/funnel/funnel-form/funnel-form.component').then(m => m.FunnelFormComponent)
  },
  {
    path: 'funnel/gestione/:id/modifica',
    loadComponent: () => import('./features/funnel/funnel-form/funnel-form.component').then(m => m.FunnelFormComponent)
  },
  {
    path: 'funnel/gestione/:id',
    loadComponent: () => import('./features/funnel/funnel-detail/funnel-detail.component').then(m => m.FunnelDetailComponent)
  },
  {
    path: 'funnel/dettagli',
    loadComponent: () => import('./features/funnel/dettaglio-funnel-list/dettaglio-funnel-list.component').then(m => m.DettaglioFunnelListComponent)
  },
  {
    path: 'funnel/dettagli/nuovo',
    loadComponent: () => import('./features/funnel/dettaglio-funnel-form/dettaglio-funnel-form.component').then(m => m.DettaglioFunnelFormComponent)
  },
  {
    path: 'funnel/dettagli/:dtFuCodice/:dtFuDetta/modifica',
    loadComponent: () => import('./features/funnel/dettaglio-funnel-form/dettaglio-funnel-form.component').then(m => m.DettaglioFunnelFormComponent)
  },
  {
    path: 'funnel/dettagli/:dtFuCodice/:dtFuDetta',
    loadComponent: () => import('./features/funnel/dettaglio-funnel-detail/dettaglio-funnel-detail.component').then(m => m.DettaglioFunnelDetailComponent)
  },


  // Redirect compatibilità con la versione precedente del frontend.
  { path: 'anagrafiche', redirectTo: 'anagrafici', pathMatch: 'full' },
  { path: 'anagrafiche/clienti/nuovo', redirectTo: 'anagrafici/clienti/nuovo', pathMatch: 'full' },
  { path: 'anagrafiche/personale/nuovo', redirectTo: 'anagrafici/personale/nuovo', pathMatch: 'full' },

  {
    path: '**',
    redirectTo: ''
  }
];
