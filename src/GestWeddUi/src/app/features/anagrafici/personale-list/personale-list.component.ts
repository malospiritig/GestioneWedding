import { Component, OnInit, computed, effect, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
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
import { AnagraficaPersonaleDto } from '../../../core/models/anagrafica-personale.model';
import { UiMessage } from '../../../core/models/api-result.model';
import { AnagraficaPersonaleService } from '../../../core/services/anagrafica-personale.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-personale-list',
  standalone: true,
  imports: [
    RouterLink,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatProgressSpinnerModule, MatChipsModule, MatTooltipModule, MatDialogModule
  ],
  templateUrl: './personale-list.component.html'
})
export class PersonaleListComponent implements OnInit {
  private readonly personaleService = inject(AnagraficaPersonaleService);
  private readonly dialog = inject(MatDialog);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly personale = signal<AnagraficaPersonaleDto[]>([]);
  readonly searchTerm = signal('');
  readonly message = signal<UiMessage | null>(null);

  readonly filteredPersonale = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const items = this.personale();
    if (!term) {
      return items;
    }

    return items.filter(item =>
      `${item.persCodice} ${item.persNomeCompleto} ${item.persTipo}`
        .toLowerCase()
        .includes(term)
    );
  });

  readonly dataSource = new MatTableDataSource<AnagraficaPersonaleDto>([]);
  readonly sort = viewChild(MatSort);
  readonly paginator = viewChild(MatPaginator);
  readonly displayedColumns = ['persCodice', 'persNomeCompleto', 'azioni'];

  constructor() {
    effect(() => {
      const sort = this.sort();
      const paginator = this.paginator();
      this.dataSource.data = this.filteredPersonale();
      if (sort) this.dataSource.sort = sort;
      if (paginator) this.dataSource.paginator = paginator;
    });
  }

  ngOnInit(): void {
    if (history.state?.deleted) {
      this.message.set({ type: 'success', title: 'Personale eliminato', detail: 'L\'anagrafica personale è stata cancellata correttamente.' });
    }
    this.loadPersonale();
  }

  loadPersonale(): void {
    this.loading.set(true);
    this.personaleService.getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: items => this.personale.set([...items].sort((a, b) => a.persNomeCompleto.localeCompare(b.persNomeCompleto, 'it'))),
        error: error => this.setErrorMessage(error)
      });
  }

  askDelete(persona: AnagraficaPersonaleDto): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Elimina personale',
        message: `Confermi l'eliminazione di "${persona.persNomeCompleto}"?`,
        confirmLabel: 'Elimina',
        dangerous: true
      } satisfies ConfirmDialogData
    });
    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.deleting.set(true);
      this.personaleService.delete(persona.persCodice)
        .pipe(finalize(() => this.deleting.set(false)))
        .subscribe({
          next: () => {
            this.personale.update(items => items.filter(item => item.persCodice !== persona.persCodice));
            this.message.set({
              type: 'success',
              title: 'Personale eliminato',
              detail: `L'anagrafica personale ${persona.persNomeCompleto} è stata eliminata correttamente.`
            });
          },
          error: error => this.setErrorMessage(error)
        });
    });
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  private setErrorMessage(error: unknown): void {
    const detail = error instanceof GestWeddApiError
      ? error.detail
      : 'Errore non previsto durante la comunicazione con la Web API.';

    this.message.set({ type: 'danger', title: 'Operazione non completata', detail });
  }
}
