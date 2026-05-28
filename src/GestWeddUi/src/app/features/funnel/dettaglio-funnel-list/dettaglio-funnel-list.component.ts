import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { UiMessage } from '../../../core/models/api-result.model';
import { DettaglioFunnelDto, FunnelDto } from '../../../core/models/funnel.model';
import { DettaglioFunnelService } from '../../../core/services/dettaglio-funnel.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { FunnelService } from '../../../core/services/funnel.service';

@Component({
  selector: 'app-dettaglio-funnel-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dettaglio-funnel-list.component.html'
})
export class DettaglioFunnelListComponent implements OnInit {
  private readonly dettaglioService = inject(DettaglioFunnelService);
  private readonly funnelService = inject(FunnelService);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly dettagli = signal<DettaglioFunnelDto[]>([]);
  readonly funnels = signal<FunnelDto[]>([]);
  readonly searchTerm = signal('');
  readonly message = signal<UiMessage | null>(null);
  readonly dettaglioDaEliminare = signal<DettaglioFunnelDto | null>(null);

  readonly filteredDettagli = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const items = this.dettagli();
    if (!term) {
      return items;
    }

    return items.filter(item =>
      `${item.dtFuCodice} ${item.dtFuDetta} ${item.dtFuDataDett} ${item.dtFuStep} ${this.getFunnelLabel(item.dtFuCodice)}`
        .toLowerCase()
        .includes(term)
    );
  });

  ngOnInit(): void {
    if (history.state?.deleted) {
      this.message.set({ type: 'success', title: 'Dettaglio eliminato', detail: 'Il dettaglio funnel è stato cancellato correttamente.' });
    }
    this.loadData();
  }

  loadData(): void {
    this.message.set(null);
    this.loading.set(true);

    forkJoin({
      dettagli: this.dettaglioService.getAll(),
      funnels: this.funnelService.getAll()
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: result => {
          this.dettagli.set([...result.dettagli].sort((a, b) => b.dtFuDataDett.localeCompare(a.dtFuDataDett) || b.dtFuCodice - a.dtFuCodice || b.dtFuDetta - a.dtFuDetta));
          this.funnels.set(result.funnels);
        },
        error: error => this.setErrorMessage(error)
      });
  }

  askDelete(dettaglio: DettaglioFunnelDto): void {
    this.dettaglioDaEliminare.set(dettaglio);
  }

  cancelDelete(): void {
    this.dettaglioDaEliminare.set(null);
  }

  confirmDelete(): void {
    const dettaglio = this.dettaglioDaEliminare();
    if (!dettaglio) {
      return;
    }

    this.deleting.set(true);
    this.dettaglioService.delete(dettaglio.dtFuCodice, dettaglio.dtFuDetta)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.dettagli.update(items => items.filter(item => !(item.dtFuCodice === dettaglio.dtFuCodice && item.dtFuDetta === dettaglio.dtFuDetta)));
          this.dettaglioDaEliminare.set(null);
          this.message.set({
            type: 'success',
            title: 'Dettaglio eliminato',
            detail: `Il dettaglio ${dettaglio.dtFuCodice}/${dettaglio.dtFuDetta} è stato eliminato correttamente.`
          });
        },
        error: error => this.setErrorMessage(error)
      });
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  getFunnelLabel(id: number): string {
    const funnel = this.funnels().find(item => item.funnCodice === id);
    if (!funnel) {
      return `Funnel #${id}`;
    }

    return `Funnel #${funnel.funnCodice} · Richiesta #${funnel.funnRiMaCodice}`;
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
