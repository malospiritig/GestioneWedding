import { Component, OnInit, computed, inject, signal } from '@angular/core';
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
  selector: 'app-tipologie-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './tipologie-list.component.html'
})
export class TipologieListComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tipologieService = inject(TipologieService);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly items = signal<TipologiaDto[]>([]);
  readonly searchTerm = signal('');
  readonly message = signal<UiMessage | null>(null);
  readonly itemDaEliminare = signal<TipologiaDto | null>(null);

  readonly config = signal<TipologiaConfig>(TIPOLOGIE_CONFIG.cliente);

  readonly filteredItems = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const config = this.config();
    const items = this.items();
    if (!term) {
      return items;
    }

    return items.filter(item =>
      `${this.idOf(item)} ${getTipologiaDescrizione(config, item)}`
        .toLowerCase()
        .includes(term)
    );
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const kind = params.get('tipo') as TipologiaKind | null;
      if (!kind || !TIPOLOGIE_CONFIG[kind]) {
        this.router.navigate(['/anagrafici/tipologie']);
        return;
      }

      this.config.set(TIPOLOGIE_CONFIG[kind]);
      this.searchTerm.set('');
      this.itemDaEliminare.set(null);
      this.loadItems();
      if (history.state?.deleted) {
        this.message.set({
          type: 'success',
          title: 'Tipologia eliminata',
          detail: 'La voce selezionata è stata eliminata correttamente.'
        });
      }
    });
  }

  loadItems(): void {
    this.message.set(null);
    this.loading.set(true);
    this.tipologieService.getAll(this.config())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: items => this.items.set(items),
        error: error => this.setErrorMessage(error)
      });
  }

  askDelete(item: TipologiaDto): void {
    this.itemDaEliminare.set(item);
  }

  cancelDelete(): void {
    this.itemDaEliminare.set(null);
  }

  confirmDelete(): void {
    const item = this.itemDaEliminare();
    if (!item) {
      return;
    }

    const config = this.config();
    const id = getTipologiaId(config, item);
    const descrizione = getTipologiaDescrizione(config, item);

    this.deleting.set(true);
    this.tipologieService.delete(config, id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.items.update(items => items.filter(row => getTipologiaId(config, row) !== id));
          this.itemDaEliminare.set(null);
          this.message.set({
            type: 'success',
            title: 'Tipologia eliminata',
            detail: `La voce ${descrizione} è stata eliminata correttamente.`
          });
        },
        error: error => this.setErrorMessage(error)
      });
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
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
