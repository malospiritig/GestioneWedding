import { Component, OnInit, computed, effect, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { UiMessage } from '../../../core/models/api-result.model';
import { DettaglioFunnelDto, FunnelDto } from '../../../core/models/funnel.model';
import { DettaglioFunnelService } from '../../../core/services/dettaglio-funnel.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { FunnelService } from '../../../core/services/funnel.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-dettaglio-funnel-list',
  standalone: true,
  imports: [
    RouterLink,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatProgressSpinnerModule, MatChipsModule, MatTooltipModule, MatDialogModule
  ],
  templateUrl: './dettaglio-funnel-list.component.html'
})
export class DettaglioFunnelListComponent implements OnInit {
  private readonly dettaglioService = inject(DettaglioFunnelService);
  private readonly funnelService = inject(FunnelService);
  private readonly dialog = inject(MatDialog);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly dettagli = signal<DettaglioFunnelDto[]>([]);
  readonly funnels = signal<FunnelDto[]>([]);
  readonly searchTerm = signal('');
  readonly message = signal<UiMessage | null>(null);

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

  readonly dataSource = new MatTableDataSource<DettaglioFunnelDto>([]);
  readonly sort = viewChild(MatSort);
  readonly paginator = viewChild(MatPaginator);
  readonly displayedColumns = ['funnel', 'dtFuDetta', 'dtFuDataDett', 'dtFuStep', 'azioni'];

  constructor() {
    effect(() => {
      const sort = this.sort();
      const paginator = this.paginator();
      this.dataSource.data = this.filteredDettagli();
      if (sort) this.dataSource.sort = sort;
      if (paginator) this.dataSource.paginator = paginator;
    });
  }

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
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Elimina dettaglio funnel',
        message: `Confermi l'eliminazione del dettaglio ${dettaglio.dtFuCodice}/${dettaglio.dtFuDetta}?`,
        confirmLabel: 'Elimina',
        dangerous: true
      } satisfies ConfirmDialogData
    });
    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.deleting.set(true);
      this.dettaglioService.delete(dettaglio.dtFuCodice, dettaglio.dtFuDetta)
        .pipe(finalize(() => this.deleting.set(false)))
        .subscribe({
          next: () => {
            this.dettagli.update(items => items.filter(item => !(item.dtFuCodice === dettaglio.dtFuCodice && item.dtFuDetta === dettaglio.dtFuDetta)));
            this.message.set({
              type: 'success',
              title: 'Dettaglio eliminato',
              detail: `Il dettaglio ${dettaglio.dtFuCodice}/${dettaglio.dtFuDetta} è stato eliminato correttamente.`
            });
          },
          error: error => this.setErrorMessage(error)
        });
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
