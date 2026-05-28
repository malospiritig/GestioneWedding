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
import { FunnelDto } from '../../../core/models/funnel.model';
import { RichiestaMatrimonioDto } from '../../../core/models/richiesta-matrimonio.model';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { FunnelService } from '../../../core/services/funnel.service';
import { RichiesteMatrimonioService } from '../../../core/services/richieste-matrimonio.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-funnel-list',
  standalone: true,
  imports: [
    RouterLink,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatProgressSpinnerModule, MatChipsModule, MatTooltipModule, MatDialogModule
  ],
  templateUrl: './funnel-list.component.html'
})
export class FunnelListComponent implements OnInit {
  private readonly funnelService = inject(FunnelService);
  private readonly richiesteService = inject(RichiesteMatrimonioService);
  private readonly dialog = inject(MatDialog);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly funnels = signal<FunnelDto[]>([]);
  readonly richieste = signal<RichiestaMatrimonioDto[]>([]);
  readonly searchTerm = signal('');
  readonly message = signal<UiMessage | null>(null);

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

  readonly dataSource = new MatTableDataSource<FunnelDto>([]);
  readonly sort = viewChild(MatSort);
  readonly paginator = viewChild(MatPaginator);
  readonly displayedColumns = ['funnCodice', 'richiesta', 'funnTipoFunnel', 'azioni'];

  constructor() {
    effect(() => {
      const sort = this.sort();
      const paginator = this.paginator();
      this.dataSource.data = this.filteredFunnels();
      if (sort) this.dataSource.sort = sort;
      if (paginator) this.dataSource.paginator = paginator;
    });
  }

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
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Elimina funnel',
        message: `Confermi l'eliminazione del funnel #${funnel.funnCodice}?`,
        confirmLabel: 'Elimina',
        dangerous: true
      } satisfies ConfirmDialogData
    });
    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.deleting.set(true);
      this.funnelService.delete(funnel.funnCodice)
        .pipe(finalize(() => this.deleting.set(false)))
        .subscribe({
          next: () => {
            this.funnels.update(items => items.filter(item => item.funnCodice !== funnel.funnCodice));
            this.message.set({
              type: 'success',
              title: 'Funnel eliminato',
              detail: `Il funnel #${funnel.funnCodice} è stato eliminato correttamente.`
            });
          },
          error: error => this.setErrorMessage(error)
        });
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
