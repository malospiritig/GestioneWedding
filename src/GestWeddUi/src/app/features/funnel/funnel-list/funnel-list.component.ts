import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { UiMessage } from '../../../core/models/api-result.model';
import { FunnelDto } from '../../../core/models/funnel.model';
import { RichiestaMatrimonioDto } from '../../../core/models/richiesta-matrimonio.model';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { FunnelService } from '../../../core/services/funnel.service';
import { RichiesteMatrimonioService } from '../../../core/services/richieste-matrimonio.service';

@Component({
  selector: 'app-funnel-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './funnel-list.component.html'
})
export class FunnelListComponent implements OnInit {
  private readonly funnelService = inject(FunnelService);
  private readonly richiesteService = inject(RichiesteMatrimonioService);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly funnels = signal<FunnelDto[]>([]);
  readonly richieste = signal<RichiestaMatrimonioDto[]>([]);
  readonly searchTerm = signal('');
  readonly message = signal<UiMessage | null>(null);
  readonly funnelDaEliminare = signal<FunnelDto | null>(null);

  readonly filteredFunnels = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const items = this.funnels();
    if (!term) {
      return items;
    }

    return items.filter(item =>
      `${item.funnCodice} ${item.funnRiMaCodice} ${item.funnTipoFunnel} ${this.getRichiestaLabel(item.funnRiMaCodice)}`
        .toLowerCase()
        .includes(term)
    );
  });

  ngOnInit(): void {
    if (history.state?.deleted) {
      this.message.set({ type: 'success', title: 'Funnel eliminato', detail: 'Il funnel è stato cancellato correttamente.' });
    }
    this.loadData();
  }

  loadData(): void {
    this.message.set(null);
    this.loading.set(true);

    forkJoin({
      funnels: this.funnelService.getAll(),
      richieste: this.richiesteService.getAll()
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: result => {
          this.funnels.set([...result.funnels].sort((a, b) => b.funnCodice - a.funnCodice));
          this.richieste.set(result.richieste);
        },
        error: error => this.setErrorMessage(error)
      });
  }

  askDelete(funnel: FunnelDto): void {
    this.funnelDaEliminare.set(funnel);
  }

  cancelDelete(): void {
    this.funnelDaEliminare.set(null);
  }

  confirmDelete(): void {
    const funnel = this.funnelDaEliminare();
    if (!funnel) {
      return;
    }

    this.deleting.set(true);
    this.funnelService.delete(funnel.funnCodice)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.funnels.update(items => items.filter(item => item.funnCodice !== funnel.funnCodice));
          this.funnelDaEliminare.set(null);
          this.message.set({
            type: 'success',
            title: 'Funnel eliminato',
            detail: `Il funnel #${funnel.funnCodice} è stato eliminato correttamente.`
          });
        },
        error: error => this.setErrorMessage(error)
      });
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  getRichiestaLabel(id: number): string {
    const richiesta = this.richieste().find(item => item.riMaCodice === id);
    if (!richiesta) {
      return `Richiesta #${id}`;
    }

    return `Richiesta #${richiesta.riMaCodice} · Evento ${richiesta.riMaDtEv}${richiesta.riMaLuogo ? ' · ' + richiesta.riMaLuogo : ''}`;
  }

  private setErrorMessage(error: unknown): void {
    const detail = error instanceof GestWeddApiError
      ? error.detail
      : 'Errore non previsto durante la comunicazione con la Web API.';

    this.message.set({
      type: 'danger',
      title: 'Operazione non completata',
      detail
    });
  }
}
