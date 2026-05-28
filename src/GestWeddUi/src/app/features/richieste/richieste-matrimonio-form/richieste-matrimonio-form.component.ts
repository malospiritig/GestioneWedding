import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin, switchMap } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { AnagraficaClienteDto } from '../../../core/models/anagrafica-cliente.model';
import { UiMessage } from '../../../core/models/api-result.model';
import { RichiestaMatrimonioCreateDto, RichiestaMatrimonioDto } from '../../../core/models/richiesta-matrimonio.model';
import { TIPOLOGIE_CONFIG, TipologiaCanaleDto, TipologiaRichiestaDto, TipologiaStatoDto } from '../../../core/models/tipologia.model';
import { AnagraficaClientiService } from '../../../core/services/anagrafica-clienti.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { RichiesteMatrimonioService } from '../../../core/services/richieste-matrimonio.service';
import { TipologieService } from '../../../core/services/tipologie.service';

@Component({
  selector: 'app-richieste-matrimonio-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDividerModule
  ],
  templateUrl: './richieste-matrimonio-form.component.html'
})
export class RichiesteMatrimonioFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly richiesteService = inject(RichiesteMatrimonioService);
  private readonly clientiService = inject(AnagraficaClientiService);
  private readonly tipologieService = inject(TipologieService);

  readonly loading = signal(false);
  readonly loadingLookups = signal(false);
  readonly saving = signal(false);
  readonly clienti = signal<AnagraficaClienteDto[]>([]);
  readonly tipologieRichiesta = signal<TipologiaRichiestaDto[]>([]);
  readonly tipologieCanale = signal<TipologiaCanaleDto[]>([]);
  readonly tipologieStato = signal<TipologiaStatoDto[]>([]);
  readonly message = signal<UiMessage | null>(null);
  readonly richiesta = signal<RichiestaMatrimonioDto | null>(null);

  readonly richiestaId = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly isEditMode = this.richiestaId !== null;

  readonly form = this.fb.nonNullable.group({
    riMaCliente: [0, [Validators.required, Validators.min(1)]],
    riMaTipo: [0, [Validators.required, Validators.min(1)]],
    riMaCana: [0, [Validators.required, Validators.min(1)]],
    riMaStatus: [0, [Validators.required, Validators.min(1)]],
    riMaDtRi: ['', [Validators.required]],
    riMaDtEv: ['', [Validators.required]],
    riMaLuogo: ['', [Validators.maxLength(150)]],
    riMaIndirizzo: ['', [Validators.maxLength(250)]]
  });

  ngOnInit(): void {
    this.form.enable({ emitEvent: false });
    this.loadLookups();
    if (this.isEditMode && this.richiestaId !== null) {
      this.loadRichiesta(this.richiestaId);
    } else {
      const today = new Date().toISOString().slice(0, 10);
      this.form.patchValue({ riMaDtRi: today, riMaDtEv: today });
    }
  }

  save(): void {
    this.message.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message.set({
        type: 'danger',
        title: 'Dati non validi',
        detail: 'Compila i campi obbligatori e verifica la lunghezza di luogo e indirizzo.'
      });
      return;
    }

    const dto = this.toDto();
    if (dto.riMaDtEv < dto.riMaDtRi) {
      this.message.set({
        type: 'danger',
        title: 'Date non coerenti',
        detail: 'La data evento non può essere precedente alla data richiesta.'
      });
      return;
    }

    this.saving.set(true);

    if (this.isEditMode && this.richiestaId !== null) {
      const id = this.richiestaId;
      this.message.set({
        type: 'info',
        title: 'Salvataggio in corso',
        detail: 'Sto aggiornando la richiesta matrimonio sul database.'
      });

      this.richiesteService.update(id, dto)
        .pipe(
          switchMap(() => this.richiesteService.getById(id)),
          finalize(() => this.saving.set(false))
        )
        .subscribe({
          next: updated => {
            this.richiesta.set(updated);
            this.patchForm(updated);
            this.form.markAsPristine();
            this.form.enable({ emitEvent: false });
            this.message.set({
              type: 'success',
              title: 'Modifiche salvate',
              detail: 'La richiesta matrimonio è stata aggiornata correttamente.'
            });
          },
          error: error => this.setErrorMessage(error)
        });
      return;
    }

    this.richiesteService.create(dto)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: created => this.router.navigate(['/richieste/matrimonio', created.riMaCodice], { state: { created: true } }),
        error: error => this.setErrorMessage(error)
      });
  }

  resetForm(): void {
    this.message.set(null);
    this.form.enable({ emitEvent: false });
    if (this.richiesta()) {
      this.patchForm(this.richiesta()!);
    } else {
      const today = new Date().toISOString().slice(0, 10);
      this.form.reset({
        riMaCliente: 0,
        riMaTipo: 0,
        riMaCana: 0,
        riMaStatus: 0,
        riMaDtRi: today,
        riMaDtEv: today,
        riMaLuogo: '',
        riMaIndirizzo: ''
      });
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  private loadLookups(): void {
    this.loadingLookups.set(true);
    forkJoin({
      clienti: this.clientiService.getAll(),
      tipologieRichiesta: this.tipologieService.getAll(TIPOLOGIE_CONFIG.richiesta),
      tipologieCanale: this.tipologieService.getAll(TIPOLOGIE_CONFIG.canale),
      tipologieStato: this.tipologieService.getAll(TIPOLOGIE_CONFIG.stato)
    })
      .pipe(finalize(() => this.loadingLookups.set(false)))
      .subscribe({
        next: result => {
          this.clienti.set([...result.clienti].sort((a, b) => a.cliNomeCompleto.localeCompare(b.cliNomeCompleto, 'it')));
          this.tipologieRichiesta.set(result.tipologieRichiesta as TipologiaRichiestaDto[]);
          this.tipologieCanale.set(result.tipologieCanale as TipologiaCanaleDto[]);
          this.tipologieStato.set(result.tipologieStato as TipologiaStatoDto[]);
        },
        error: error => this.setErrorMessage(error)
      });
  }

  private loadRichiesta(id: number): void {
    this.loading.set(true);
    this.richiesteService.getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: richiesta => {
          this.richiesta.set(richiesta);
          this.patchForm(richiesta);
          this.form.enable({ emitEvent: false });
        },
        error: error => this.setErrorMessage(error)
      });
  }

  private patchForm(richiesta: RichiestaMatrimonioDto): void {
    this.form.patchValue({
      riMaCliente: richiesta.riMaCliente,
      riMaTipo: richiesta.riMaTipo,
      riMaCana: richiesta.riMaCana,
      riMaStatus: richiesta.riMaStatus,
      riMaDtRi: richiesta.riMaDtRi,
      riMaDtEv: richiesta.riMaDtEv,
      riMaLuogo: richiesta.riMaLuogo ?? '',
      riMaIndirizzo: richiesta.riMaIndirizzo ?? ''
    });
  }

  private toDto(): RichiestaMatrimonioCreateDto {
    const value = this.form.getRawValue();
    return {
      riMaCliente: Number(value.riMaCliente),
      riMaTipo: Number(value.riMaTipo),
      riMaCana: Number(value.riMaCana),
      riMaStatus: Number(value.riMaStatus),
      riMaDtRi: value.riMaDtRi,
      riMaDtEv: value.riMaDtEv,
      riMaLuogo: this.nullIfEmpty(value.riMaLuogo),
      riMaIndirizzo: this.nullIfEmpty(value.riMaIndirizzo)
    };
  }

  private nullIfEmpty(value: string | null | undefined): string | null {
    const normalized = value?.trim();
    return normalized ? normalized : null;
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
