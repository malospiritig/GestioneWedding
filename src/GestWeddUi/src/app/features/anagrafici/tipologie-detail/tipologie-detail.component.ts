import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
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

@Component({
  selector: 'app-tipologie-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './tipologie-detail.component.html'
})
export class TipologieDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tipologieService = inject(TipologieService);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly item = signal<TipologiaDto | null>(null);
  readonly message = signal<UiMessage | null>(null);
  readonly confirmDeleteVisible = signal(false);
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

  openDeleteConfirm(): void {
    this.confirmDeleteVisible.set(true);
  }

  closeDeleteConfirm(): void {
    this.confirmDeleteVisible.set(false);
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
