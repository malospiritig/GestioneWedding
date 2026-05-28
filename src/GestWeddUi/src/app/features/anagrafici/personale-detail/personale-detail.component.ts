import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AnagraficaPersonaleDto } from '../../../core/models/anagrafica-personale.model';
import { UiMessage } from '../../../core/models/api-result.model';
import { AnagraficaPersonaleService } from '../../../core/services/anagrafica-personale.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';

@Component({
  selector: 'app-personale-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './personale-detail.component.html'
})
export class PersonaleDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly personaleService = inject(AnagraficaPersonaleService);

  readonly loading = signal(false);
  readonly deleting = signal(false);
  readonly showDeleteConfirm = signal(false);
  readonly persona = signal<AnagraficaPersonaleDto | null>(null);
  readonly message = signal<UiMessage | null>(null);

  readonly personaId = Number(this.route.snapshot.paramMap.get('id'));

  ngOnInit(): void {
    if (history.state?.created) {
      this.message.set({ type: 'success', title: 'Personale creato', detail: 'La nuova anagrafica personale è stata salvata correttamente.' });
    }
    if (history.state?.saved) {
      this.message.set({ type: 'success', title: 'Personale aggiornato', detail: 'Le modifiche all’anagrafica personale sono state salvate correttamente.' });
    }

    this.loadPersona();
  }

  loadPersona(): void {
    this.loading.set(true);
    this.personaleService.getById(this.personaId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: item => this.persona.set(item),
        error: error => this.setErrorMessage(error)
      });
  }

  confirmDelete(): void {
    this.deleting.set(true);
    this.personaleService.delete(this.personaId)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/anagrafici/personale'], { state: { deleted: true } }),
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
