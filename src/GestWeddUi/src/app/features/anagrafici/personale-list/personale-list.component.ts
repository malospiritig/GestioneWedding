import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AnagraficaPersonaleDto } from '../../../core/models/anagrafica-personale.model';
import { UiMessage } from '../../../core/models/api-result.model';
import { AnagraficaPersonaleService } from '../../../core/services/anagrafica-personale.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';

@Component({
  selector: 'app-personale-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './personale-list.component.html'
})
export class PersonaleListComponent implements OnInit {
  private readonly personaleService = inject(AnagraficaPersonaleService);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly personale = signal<AnagraficaPersonaleDto[]>([]);
  readonly searchTerm = signal('');
  readonly message = signal<UiMessage | null>(null);
  readonly personaDaEliminare = signal<AnagraficaPersonaleDto | null>(null);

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

  ngOnInit(): void {
    if (history.state?.deleted) {
      this.message.set({ type: 'success', title: 'Personale eliminato', detail: 'L’anagrafica personale è stata cancellata correttamente.' });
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
    this.personaDaEliminare.set(persona);
  }

  cancelDelete(): void {
    this.personaDaEliminare.set(null);
  }

  confirmDelete(): void {
    const persona = this.personaDaEliminare();
    if (!persona) {
      return;
    }

    this.deleting.set(true);
    this.personaleService.delete(persona.persCodice)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.personale.update(items => items.filter(item => item.persCodice !== persona.persCodice));
          this.personaDaEliminare.set(null);
          this.message.set({
            type: 'success',
            title: 'Personale eliminato',
            detail: `L’anagrafica personale ${persona.persNomeCompleto} è stata eliminata correttamente.`
          });
        },
        error: error => this.setErrorMessage(error)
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
