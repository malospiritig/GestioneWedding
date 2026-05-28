import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { UiMessage } from '../../../core/models/api-result.model';
import { DettaglioFunnelDto, FunnelDto } from '../../../core/models/funnel.model';
import { RichiestaMatrimonioDto } from '../../../core/models/richiesta-matrimonio.model';
import { DettaglioFunnelService } from '../../../core/services/dettaglio-funnel.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { FunnelService } from '../../../core/services/funnel.service';
import { RichiesteMatrimonioService } from '../../../core/services/richieste-matrimonio.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-funnel-detail',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatChipsModule, MatDividerModule,
    MatTableModule, MatDialogModule
  ],
  templateUrl: './funnel-detail.component.html'
})
export class FunnelDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly funnelService = inject(FunnelService);
  private readonly richiesteService = inject(RichiesteMatrimonioService);
  private readonly dettaglioService = inject(DettaglioFunnelService);
  private readonly dialog = inject(MatDialog);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly funnel = signal<FunnelDto | null>(null);
  readonly richiesta = signal<RichiestaMatrimonioDto | null>(null);
  readonly dettagli = signal<DettaglioFunnelDto[]>([]);
  readonly message = signal<UiMessage | null>(null);

  readonly funnelId = Number(this.route.snapshot.paramMap.get('id'));

  readonly dettagliFunnel = computed(() => {
    const id = this.funnel()?.funnCodice;
    if (!id) {
      return [];
    }
    return this.dettagli()
      .filter(item => item.dtFuCodice === id)
      .sort((a, b) => a.dtFuStep - b.dtFuStep || a.dtFuDetta - b.dtFuDetta);
  });

  readonly displayedColumnsDettagli = ['dtFuDetta', 'dtFuDataDett', 'dtFuStep', 'azioni'];

  ngOnInit(): void {
    if (history.state?.created) {
      this.message.set({ type: 'success', title: 'Funnel creato', detail: 'Il funnel è stato creato correttamente.' });
    }
    this.loadData();
  }

  loadData(): void {
    if (!this.funnelId) {
      this.message.set({ type: 'danger', title: 'Codice non valido', detail: 'Il codice funnel non è valido.' });
      return;
    }

    this.loading.set(true);
    this.funnelService.getById(this.funnelId)
      .subscribe({
        next: funnel => {
          this.funnel.set(funnel);
          forkJoin({
            richiesta: this.richiesteService.getById(funnel.funnRiMaCodice),
            dettagli: this.dettaglioService.getAll()
          })
            .pipe(finalize(() => this.loading.set(false)))
            .subscribe({
              next: result => {
                this.richiesta.set(result.richiesta);
                this.dettagli.set(result.dettagli);
              },
              error: error => this.setErrorMessage(error)
            });
        },
        error: error => {
          this.loading.set(false);
          this.setErrorMessage(error);
        }
      });
  }

  onDeleteClick(): void {
    const funnel = this.funnel();
    if (!funnel) return;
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
          next: () => this.router.navigate(['/funnel/gestione'], { state: { deleted: true } }),
          error: error => this.setErrorMessage(error)
        });
    });
  }

  private setErrorMessage(error: unknown): void {
    const detail = error instanceof GestWeddApiError
      ? error.detail
      : 'Errore non previsto durante la comunicazione con la Web API.';

    this.message.set({ type: 'danger', title: 'Operazione non completata', detail });
  }
}
