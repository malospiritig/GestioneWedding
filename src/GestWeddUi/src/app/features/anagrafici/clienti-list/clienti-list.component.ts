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
import { AnagraficaClienteDto } from '../../../core/models/anagrafica-cliente.model';
import { UiMessage } from '../../../core/models/api-result.model';
import { AnagraficaClientiService } from '../../../core/services/anagrafica-clienti.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-clienti-list',
  standalone: true,
  imports: [
    RouterLink,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatProgressSpinnerModule, MatChipsModule, MatTooltipModule, MatDialogModule
  ],
  templateUrl: './clienti-list.component.html'
})
export class ClientiListComponent implements OnInit {
  private readonly clientiService = inject(AnagraficaClientiService);
  private readonly dialog = inject(MatDialog);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly clienti = signal<AnagraficaClienteDto[]>([]);
  readonly searchTerm = signal('');
  readonly message = signal<UiMessage | null>(null);

  readonly filteredClienti = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const items = this.clienti();
    if (!term) return items;
    return items.filter(item =>
      `${item.cliCodice} ${item.cliNomeCompleto} ${item.cliCf ?? ''} ${item.cliPiva ?? ''} ${item.cliEmail ?? ''} ${item.cliContatto ?? ''}`
        .toLowerCase().includes(term)
    );
  });

  readonly dataSource = new MatTableDataSource<AnagraficaClienteDto>([]);
  readonly sort = viewChild(MatSort);
  readonly paginator = viewChild(MatPaginator);
  readonly displayedColumns = ['cliCodice', 'cliNomeCompleto', 'cliCf', 'contatti', 'cliProvincia', 'azioni'];

  constructor() {
    effect(() => {
      const sort = this.sort();
      const paginator = this.paginator();
      this.dataSource.data = this.filteredClienti();
      if (sort) this.dataSource.sort = sort;
      if (paginator) this.dataSource.paginator = paginator;
    });
  }

  ngOnInit(): void {
    if (history.state?.deleted) {
      this.message.set({ type: 'success', title: 'Cliente eliminato', detail: 'L\'anagrafica cliente è stata cancellata correttamente.' });
    }
    this.loadClienti();
  }

  loadClienti(): void {
    this.message.set(null);
    this.loading.set(true);
    this.clientiService.getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: items => this.clienti.set([...items].sort((a, b) => a.cliNomeCompleto.localeCompare(b.cliNomeCompleto, 'it'))),
        error: error => this.setErrorMessage(error)
      });
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  askDelete(cliente: AnagraficaClienteDto): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Elimina cliente',
        message: `Confermi l'eliminazione di "${cliente.cliNomeCompleto}"? L'operazione non è reversibile.`,
        confirmLabel: 'Elimina',
        dangerous: true
      } satisfies ConfirmDialogData
    });
    ref.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.deleting.set(true);
      this.clientiService.delete(cliente.cliCodice)
        .pipe(finalize(() => this.deleting.set(false)))
        .subscribe({
          next: () => {
            this.clienti.update(items => items.filter(i => i.cliCodice !== cliente.cliCodice));
            this.message.set({ type: 'success', title: 'Cliente eliminato', detail: `${cliente.cliNomeCompleto} è stata eliminata correttamente.` });
          },
          error: error => this.setErrorMessage(error)
        });
    });
  }

  private setErrorMessage(error: unknown): void {
    const detail = error instanceof GestWeddApiError ? error.detail : 'Errore non previsto durante la comunicazione con la Web API.';
    this.message.set({ type: 'danger', title: 'Operazione non completata', detail });
  }
}
