import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, switchMap } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { AnagraficaPersonaleCreateDto, AnagraficaPersonaleDto } from '../../../core/models/anagrafica-personale.model';
import { UiMessage } from '../../../core/models/api-result.model';
import { TipologiaPersonaleDto } from '../../../core/models/tipologia.model';
import { AnagraficaPersonaleService } from '../../../core/services/anagrafica-personale.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { TipologieService } from '../../../core/services/tipologie.service';

@Component({
  selector: 'app-personale-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDividerModule
  ],
  templateUrl: './personale-form.component.html'
})
export class PersonaleFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly personaleService = inject(AnagraficaPersonaleService);
  private readonly tipologieService = inject(TipologieService);

  readonly loading = signal(false);
  readonly loadingLookups = signal(false);
  readonly saving = signal(false);
  readonly tipologiePersonale = signal<TipologiaPersonaleDto[]>([]);
  readonly message = signal<UiMessage | null>(null);
  readonly persona = signal<AnagraficaPersonaleDto | null>(null);

  readonly personaId = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly isEditMode = this.personaId !== null;

  readonly form = this.fb.nonNullable.group({
    persTipo: [0, [Validators.required, Validators.min(1)]],
    persNomeCompleto: ['', [Validators.required, Validators.maxLength(200)]]
  });

  ngOnInit(): void {
    this.form.enable({ emitEvent: false });
    this.loadTipologie();
    if (this.isEditMode && this.personaId !== null) {
      this.loadPersona(this.personaId);
    }
  }

  save(): void {
    this.message.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message.set({ type: 'danger', title: 'Dati non validi', detail: 'Seleziona la tipologia e inserisci il nome completo.' });
      return;
    }

    const dto = this.toDto();
    this.saving.set(true);

    if (this.isEditMode && this.personaId !== null) {
      const id = this.personaId;
      this.message.set({
        type: 'info',
        title: 'Salvataggio in corso',
        detail: 'Sto aggiornando l\'anagrafica personale sul database.'
      });

      this.personaleService.update(id, dto)
        .pipe(
          switchMap(() => this.personaleService.getById(id)),
          finalize(() => this.saving.set(false))
        )
        .subscribe({
          next: updated => {
            this.persona.set(updated);
            this.patchForm(updated);
            this.form.markAsPristine();
            this.form.enable({ emitEvent: false });
            this.message.set({
              type: 'success',
              title: 'Modifiche salvate',
              detail: 'L\'anagrafica personale è stata aggiornata correttamente.'
            });
          },
          error: error => this.setErrorMessage(error)
        });
      return;
    }

    this.personaleService.create(dto)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: created => this.router.navigate(['/anagrafici/personale', created.persCodice], { state: { created: true } }),
        error: error => this.setErrorMessage(error)
      });
  }

  resetForm(): void {
    this.message.set(null);
    this.form.enable({ emitEvent: false });
    if (this.persona()) {
      this.patchForm(this.persona()!);
    } else {
      this.form.reset({ persTipo: 0, persNomeCompleto: '' });
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  private loadTipologie(): void {
    this.loadingLookups.set(true);
    this.tipologieService.getTipologiePersonale()
      .pipe(finalize(() => this.loadingLookups.set(false)))
      .subscribe({
        next: items => this.tipologiePersonale.set(items),
        error: error => this.setErrorMessage(error)
      });
  }

  private loadPersona(id: number): void {
    this.loading.set(true);
    this.personaleService.getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: persona => {
          this.persona.set(persona);
          this.patchForm(persona);
          this.form.enable({ emitEvent: false });
        },
        error: error => this.setErrorMessage(error)
      });
  }

  private patchForm(persona: AnagraficaPersonaleDto): void {
    this.form.patchValue({
      persTipo: persona.persTipo,
      persNomeCompleto: persona.persNomeCompleto ?? ''
    });
  }

  private toDto(): AnagraficaPersonaleCreateDto {
    const value = this.form.getRawValue();
    return {
      persTipo: Number(value.persTipo),
      persNomeCompleto: value.persNomeCompleto.trim()
    };
  }

  private setErrorMessage(error: unknown): void {
    const detail = error instanceof GestWeddApiError
      ? error.detail
      : 'Errore non previsto durante la comunicazione con la Web API.';

    this.message.set({ type: 'danger', title: 'Operazione non completata', detail });
  }
}
