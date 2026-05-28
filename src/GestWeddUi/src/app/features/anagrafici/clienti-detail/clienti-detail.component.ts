import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AnagraficaClienteDto } from '../../../core/models/anagrafica-cliente.model';
import { UiMessage } from '../../../core/models/api-result.model';
import { AnagraficaClientiService } from '../../../core/services/anagrafica-clienti.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';

@Component({
  selector: 'app-clienti-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './clienti-detail.component.html'
})
export class ClientiDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly clientiService = inject(AnagraficaClientiService);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly showDeleteConfirm = signal(false);
  readonly cliente = signal<AnagraficaClienteDto | null>(null);
  readonly message = signal<UiMessage | null>(null);

  readonly clienteId = Number(this.route.snapshot.paramMap.get('id'));

  ngOnInit(): void {
    if (history.state?.created) {
      this.message.set({ type: 'success', title: 'Cliente creato', detail: 'La nuova anagrafica cliente è stata salvata correttamente.' });
    }
    if (history.state?.saved) {
      this.message.set({ type: 'success', title: 'Cliente aggiornato', detail: 'Le modifiche all’anagrafica cliente sono state salvate correttamente.' });
    }

    this.loadCliente();
  }

  loadCliente(): void {
    this.loading.set(true);
    this.clientiService.getById(this.clienteId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: item => this.cliente.set(item),
        error: error => this.setErrorMessage(error)
      });
  }

  confirmDelete(): void {
    this.deleting.set(true);
    this.clientiService.delete(this.clienteId)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/anagrafici/clienti'], { state: { deleted: true } }),
        error: error => this.setErrorMessage(error)
      });
  }

  private setErrorMessage(error: unknown): void {
    const detail = error instanceof GestWeddApiError
      ? error.detail
      : 'Errore non previsto durante la comunicazione con la Web API.';

    this.message.set({ type: 'danger', title: 'Operazione non completata', detail });
  }
}
