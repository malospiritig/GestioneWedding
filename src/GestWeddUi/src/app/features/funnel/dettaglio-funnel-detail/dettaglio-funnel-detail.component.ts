import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { UiMessage } from '../../../core/models/api-result.model';
import { DettaglioFunnelDto, FunnelDto } from '../../../core/models/funnel.model';
import { DettaglioFunnelService } from '../../../core/services/dettaglio-funnel.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { FunnelService } from '../../../core/services/funnel.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-dettaglio-funnel-detail',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatChipsModule, MatDividerModule, MatDialogModule
  ],
  templateUrl: './dettaglio-funnel-detail.component.html'
})
export class DettaglioFunnelDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dettaglioService = inject(DettaglioFunnelService);
  private readonly funnelService = inject(FunnelService);
  private readonly dialog = inject(MatDialog);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly dettaglio = signal<DettaglioFunnelDto | null>(null);
  readonly funnel = signal<FunnelDto | null>(null);
  readonly message = signal<UiMessage | null>(null);

  readonly dtFuCodice = Number(this.route.snapshot.paramMap.get('dtFuCodice'));
  readonly dtFuDetta = Number(this.route.snapshot.paramMap.get('dtFuDetta'));

  ngOnInit(): void {
    if (history.state?.created) {
      this.message.set({ type: 'success', title: 'Dettaglio creato', detail: 'Il dettaglio funnel è stato creato correttamente.' });
    }
    this.loadData();
  }

  loadData(): void {
    if (!this.dtFuCodice || !this.dtFuDetta) {
      this.message.set({ type: 'danger', title: 'Chiave non valida', detail: 'La chiave del dettaglio funnel non è valida.' });
      return;
    }

    this.loading.set(true);
    forkJoin({
      dettaglio: this.dettaglioService.getById(this.dtFuCodice, this.dtFuDetta),
      funnel: this.funnelService.getById(this.dtFuCodice)
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: result => {
          this.dettaglio.set(result.dettaglio);
          this.funnel.set(result.funnel);
        },
        error: error => this.setErrorMessage(error)
      });
  }

  onDeleteClick(): void {
    const dettaglio = this.dettaglio();
    if (!dettaglio) return;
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
          next: () => this.router.navigate(['/funnel/dettagli'], { state: { deleted: true } }),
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
