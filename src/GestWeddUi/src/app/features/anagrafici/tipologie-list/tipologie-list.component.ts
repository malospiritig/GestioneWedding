import { Component, OnInit, computed, effect, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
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
  selector: 'app-tipologie-list',
  standalone: true,
  imports: [
    RouterLink,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatProgressSpinnerModule, MatChipsModule, MatTooltipModule, MatDialogModule
  ],
  templateUrl: './tipologie-list.component.html'
})
export class TipologieListComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tipologieService = inject(TipologieService);
  private readonly dialog = inject(MatDialog);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly items = signal<TipologiaDto[]>([]);
  readonly searchTerm = signal('');
  readonly message = signal<UiMessage | null>(null);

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

  readonly dataSource = new MatTableDataSource<TipologiaDto>([]);
  readonly sort = viewChild(MatSort);
  readonly paginator = viewChild(MatPaginator);
  readonly displayedColumns = ['id', 'descrizione', 'azioni'];

  constructor() {
    effect(() => {
      const sort = this.sort();
      const paginator = this.paginator();
      this.dataSource.data = this.filteredItems();
      if (sort) this.dataSource.sort = sort;
      if (paginator) this.dataSource.paginator = paginator;
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const kind = params.get('tipo') as TipologiaKind | null;
      if (!kind || !TIPOLOGIE_CONFIG[kind]) {
        this.router.navigate(['/anagrafici/tipologie']);
        return;
      }

      this.config.set(TIPOLOGIE_CONFIG[kind]);
      this.searchTerm.set('');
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
    const config = this.config();
    const descrizione = getTipologiaDescrizione(config, item);
    const id = getTipologiaId(config, item);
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
      this.deleting.set(true);
      this.tipologieService.delete(config, id)
        .pipe(finalize(() => this.deleting.set(false)))
        .subscribe({
          next: () => {
            this.items.update(items => items.filter(row => getTipologiaId(config, row) !== id));
            this.message.set({
              type: 'success',
              title: 'Tipologia eliminata',
              detail: `La voce ${descrizione} è stata eliminata correttamente.`
            });
          },
          error: error => this.setErrorMessage(error)
        });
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
