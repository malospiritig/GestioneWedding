import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AnagraficaClienteDto } from '../../../core/models/anagrafica-cliente.model';
import { UiMessage } from '../../../core/models/api-result.model';
import { AnagraficaClientiService } from '../../../core/services/anagrafica-clienti.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';

@Component({
  selector: 'app-clienti-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './clienti-list.component.html'
})
export class ClientiListComponent implements OnInit {
  private readonly clientiService = inject(AnagraficaClientiService);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly clienti = signal<AnagraficaClienteDto[]>([]);
  readonly searchTerm = signal('');
  readonly message = signal<UiMessage | null>(null);
  readonly clienteDaEliminare = signal<AnagraficaClienteDto | null>(null);

  readonly filteredClienti = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const items = this.clienti();
    if (!term) {
      return items;
    }

    return items.filter(item =>
      `${item.cliCodice} ${item.cliNomeCompleto} ${item.cliCf ?? ''} ${item.cliPiva ?? ''} ${item.cliEmail ?? ''} ${item.cliContatto ?? ''}`
        .toLowerCase()
        .includes(term)
    );
  });

  ngOnInit(): void {
    if (history.state?.deleted) {
      this.message.set({ type: 'success', title: 'Cliente eliminato', detail: 'L’anagrafica cliente è stata cancellata correttamente.' });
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

  askDelete(cliente: AnagraficaClienteDto): void {
    this.clienteDaEliminare.set(cliente);
  }

  cancelDelete(): void {
    this.clienteDaEliminare.set(null);
  }

  confirmDelete(): void {
    const cliente = this.clienteDaEliminare();
    if (!cliente) {
      return;
    }

    this.deleting.set(true);
    this.clientiService.delete(cliente.cliCodice)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.clienti.update(items => items.filter(item => item.cliCodice !== cliente.cliCodice));
          this.clienteDaEliminare.set(null);
          this.message.set({
            type: 'success',
            title: 'Cliente eliminato',
            detail: `L’anagrafica cliente ${cliente.cliNomeCompleto} è stata eliminata correttamente.`
          });
        },
        error: error => this.setErrorMessage(error)
      });
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  trackByCodice(_: number, item: AnagraficaClienteDto): number {
    return item.cliCodice;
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
