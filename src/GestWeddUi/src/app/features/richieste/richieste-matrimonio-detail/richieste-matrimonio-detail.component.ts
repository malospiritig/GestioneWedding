import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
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
  selector: 'app-richieste-matrimonio-detail',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatChipsModule, MatDividerModule, MatDialogModule
  ],
  templateUrl: './richieste-matrimonio-detail.component.html'
})
export class RichiesteMatrimonioDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly richiesteService = inject(RichiesteMatrimonioService);
  private readonly clientiService = inject(AnagraficaClientiService);
  private readonly tipologieService = inject(TipologieService);
  private readonly dialog = inject(MatDialog);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly richiesta = signal<RichiestaMatrimonioDto | null>(null);
  readonly clienti = signal<AnagraficaClienteDto[]>([]);
  readonly tipologieRichiesta = signal<TipologiaRichiestaDto[]>([]);
  readonly tipologieCanale = signal<TipologiaCanaleDto[]>([]);
  readonly tipologieStato = signal<TipologiaStatoDto[]>([]);
  readonly message = signal<UiMessage | null>(null);

  readonly richiestaId = Number(this.route.snapshot.paramMap.get('id'));

  ngOnInit(): void {
    if (history.state?.created) {
      this.message.set({ type: 'success', title: 'Richiesta creata', detail: 'La nuova richiesta matrimonio è stata registrata correttamente.' });
    } else if (history.state?.saved) {
      this.message.set({ type: 'success', title: 'Richiesta aggiornata', detail: 'Le modifiche sono state salvate correttamente.' });
    }

    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    forkJoin({
      richiesta: this.richiesteService.getById(this.richiestaId),
      clienti: this.clientiService.getAll(),
      tipologieRichiesta: this.tipologieService.getAll(TIPOLOGIE_CONFIG.richiesta),
      tipologieCanale: this.tipologieService.getAll(TIPOLOGIE_CONFIG.canale),
      tipologieStato: this.tipologieService.getAll(TIPOLOGIE_CONFIG.stato)
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: result => {
          this.richiesta.set(result.richiesta);
          this.clienti.set(result.clienti);
          this.tipologieRichiesta.set(result.tipologieRichiesta as TipologiaRichiestaDto[]);
          this.tipologieCanale.set(result.tipologieCanale as TipologiaCanaleDto[]);
          this.tipologieStato.set(result.tipologieStato as TipologiaStatoDto[]);
        },
        error: error => this.setErrorMessage(error)
      });
  }

  onDeleteClick(): void {
    const richiesta = this.richiesta();
    if (!richiesta) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Elimina richiesta matrimonio',
        message: `Confermi l'eliminazione della richiesta #${richiesta.riMaCodice}?`,
        confirmLabel: 'Elimina',
        dangerous: true
      } satisfies ConfirmDialogData
    });
    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.confirmDelete();
    });
  }

  confirmDelete(): void {
    const richiesta = this.richiesta();
    if (!richiesta) {
      return;
    }

    this.deleting.set(true);
    this.richiesteService.delete(richiesta.riMaCodice)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/richieste/matrimonio'], { state: { deleted: true } }),
        error: error => this.setErrorMessage(error)
      });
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
