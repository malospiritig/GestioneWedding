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
import { AnagraficaClienteDto } from '../../../core/models/anagrafica-cliente.model';
import { UiMessage } from '../../../core/models/api-result.model';
import { RichiestaMatrimonioDto } from '../../../core/models/richiesta-matrimonio.model';
import { TIPOLOGIE_CONFIG, TipologiaCanaleDto, TipologiaRichiestaDto, TipologiaStatoDto } from '../../../core/models/tipologia.model';
import { AnagraficaClientiService } from '../../../core/services/anagrafica-clienti.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { RichiesteMatrimonioService } from '../../../core/services/richieste-matrimonio.service';
import { TipologieService } from '../../../core/services/tipologie.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-richieste-matrimonio-list',
  standalone: true,
  imports: [
    RouterLink,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatProgressSpinnerModule, MatChipsModule, MatTooltipModule, MatDialogModule
  ],
  templateUrl: './richieste-matrimonio-list.component.html'
})
export class RichiesteMatrimonioListComponent implements OnInit {
  private readonly richiesteService = inject(RichiesteMatrimonioService);
  private readonly clientiService = inject(AnagraficaClientiService);
  private readonly tipologieService = inject(TipologieService);
  private readonly dialog = inject(MatDialog);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly richieste = signal<RichiestaMatrimonioDto[]>([]);
  readonly clienti = signal<AnagraficaClienteDto[]>([]);
  readonly tipologieRichiesta = signal<TipologiaRichiestaDto[]>([]);
  readonly tipologieCanale = signal<TipologiaCanaleDto[]>([]);
  readonly tipologieStato = signal<TipologiaStatoDto[]>([]);
  readonly searchTerm = signal('');
  readonly message = signal<UiMessage | null>(null);

  readonly filteredRichieste = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const items = this.richieste();
    if (!term) {
      return items;
    }

    return items.filter(item =>
      `${item.riMaCodice} ${this.getClienteName(item.riMaCliente)} ${this.getTipoRichiestaName(item.riMaTipo)} ${this.getCanaleName(item.riMaCana)} ${this.getStatoName(item.riMaStatus)} ${item.riMaDtRi} ${item.riMaDtEv} ${item.riMaLuogo ?? ''} ${item.riMaIndirizzo ?? ''}`
        .toLowerCase()
        .includes(term)
    );
  });

  readonly dataSource = new MatTableDataSource<RichiestaMatrimonioDto>([]);
  readonly sort = viewChild(MatSort);
  readonly paginator = viewChild(MatPaginator);
  readonly displayedColumns = ['riMaCodice', 'cliente', 'classificazione', 'date', 'luogo', 'azioni'];

  constructor() {
    effect(() => {
      const sort = this.sort();
      const paginator = this.paginator();
      this.dataSource.data = this.filteredRichieste();
      if (sort) this.dataSource.sort = sort;
      if (paginator) this.dataSource.paginator = paginator;
    });
  }

  ngOnInit(): void {
    if (history.state?.deleted) {
      this.message.set({ type: 'success', title: 'Richiesta eliminata', detail: 'La richiesta matrimonio è stata cancellata correttamente.' });
    }
    this.loadData();
  }

  loadData(): void {
    this.message.set(null);
    this.loading.set(true);

    forkJoin({
      richieste: this.richiesteService.getAll(),
      clienti: this.clientiService.getAll(),
      tipologieRichiesta: this.tipologieService.getAll(TIPOLOGIE_CONFIG.richiesta),
      tipologieCanale: this.tipologieService.getAll(TIPOLOGIE_CONFIG.canale),
      tipologieStato: this.tipologieService.getAll(TIPOLOGIE_CONFIG.stato)
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: result => {
          this.richieste.set([...result.richieste].sort((a, b) => b.riMaDtEv.localeCompare(a.riMaDtEv) || b.riMaCodice - a.riMaCodice));
          this.clienti.set(result.clienti);
          this.tipologieRichiesta.set(result.tipologieRichiesta as TipologiaRichiestaDto[]);
          this.tipologieCanale.set(result.tipologieCanale as TipologiaCanaleDto[]);
          this.tipologieStato.set(result.tipologieStato as TipologiaStatoDto[]);
        },
        error: error => this.setErrorMessage(error)
      });
  }

  askDelete(richiesta: RichiestaMatrimonioDto): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Elimina richiesta matrimonio',
        message: `Confermi l'eliminazione della richiesta #${richiesta.riMaCodice} (${this.getClienteName(richiesta.riMaCliente)})?`,
        confirmLabel: 'Elimina',
        dangerous: true
      } satisfies ConfirmDialogData
    });
    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.deleting.set(true);
      this.richiesteService.delete(richiesta.riMaCodice)
        .pipe(finalize(() => this.deleting.set(false)))
        .subscribe({
          next: () => {
            this.richieste.update(items => items.filter(item => item.riMaCodice !== richiesta.riMaCodice));
            this.message.set({
              type: 'success',
              title: 'Richiesta eliminata',
              detail: `La richiesta matrimonio #${richiesta.riMaCodice} è stata eliminata correttamente.`
            });
          },
          error: error => this.setErrorMessage(error)
        });
    });
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  getClienteName(id: number): string {
    return this.clienti().find(item => item.cliCodice === id)?.cliNomeCompleto ?? `Cliente #${id}`;
  }

  getTipoRichiestaName(id: number): string {
    return this.tipologieRichiesta().find(item => item.tricCodice === id)?.tricDescrizione ?? `Tipo #${id}`;
  }

  getCanaleName(id: number): string {
    return this.tipologieCanale().find(item => item.canaCodice === id)?.canaDescrizione ?? `Canale #${id}`;
  }

  getStatoName(id: number): string {
    return this.tipologieStato().find(item => item.statCodice === id)?.statDescrizione ?? `Stato #${id}`;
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
