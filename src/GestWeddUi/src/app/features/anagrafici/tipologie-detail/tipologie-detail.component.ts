import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { UiMessage } from '../../../core/models/api-result.model';
import {
  TIPOLOGIE_CONFIG,
  TipologiaConfig,
  TipologiaDto,
  TipologiaKind,
  getTipologiaDescrizione,
  getTipologiaId
} from '../../../core/models/tipologia.model';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { TipologieService } from '../../../core/services/tipologie.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-tipologie-detail',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatChipsModule, MatDividerModule, MatDialogModule
  ],
  templateUrl: './tipologie-detail.component.html'
})
export class TipologieDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tipologieService = inject(TipologieService);
  private readonly dialog = inject(MatDialog);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly item = signal<TipologiaDto | null>(null);
  readonly message = signal<UiMessage | null>(null);
  readonly config = signal<TipologiaConfig>(TIPOLOGIE_CONFIG.cliente);

  itemId: number | null = null;

  ngOnInit(): void {
    const kind = this.route.snapshot.paramMap.get('tipo') as TipologiaKind | null;
    if (!kind || !TIPOLOGIE_CONFIG[kind]) {
      this.router.navigate(['/anagrafici/tipologie']);
      return;
    }

    this.config.set(TIPOLOGIE_CONFIG[kind]);
    this.itemId = Number(this.route.snapshot.paramMap.get('id')) || null;
    if (!this.itemId) {
      this.router.navigate([this.config().listRoute]);
      return;
    }

    if (history.state?.saved) {
      this.message.set({ type: 'success', title: 'Modifiche salvate', detail: 'La tipologia è stata aggiornata correttamente.' });
    }
    if (history.state?.created) {
      this.message.set({ type: 'success', title: 'Tipologia creata', detail: 'La nuova voce è stata creata correttamente.' });
    }

    this.loadItem();
  }

  loadItem(): void {
    if (!this.itemId) {
      return;
    }

    this.loading.set(true);
    this.tipologieService.getById(this.config(), this.itemId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: item => this.item.set(item),
        error: error => this.setErrorMessage(error)
      });
  }

  onDeleteClick(): void {
    const item = this.item();
    if (!item) return;
    const config = this.config();
    const descrizione = getTipologiaDescrizione(config, item);
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: `Elimina ${config.singularTitle}`,
        message: `Confermi l'eliminazione di "${descrizione}"?`,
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
    const item = this.item();
    if (!item) {
      return;
    }

    const id = this.idOf(item);
    this.deleting.set(true);
    this.tipologieService.delete(this.config(), id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => this.router.navigate([this.config().listRoute], { state: { deleted: true } }),
        error: error => this.setErrorMessage(error)
      });
  }

  idOf(item: TipologiaDto): number {
    return getTipologiaId(this.config(), item);
  }

  descrizioneOf(item: TipologiaDto): string {
    return getTipologiaDescrizione(this.config(), item);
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
