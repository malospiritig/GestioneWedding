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
import { UiMessage } from '../../../core/models/api-result.model';
import {
  TIPOLOGIE_CONFIG,
  TipologiaConfig,
  TipologiaDto,
  TipologiaKind,
  buildTipologiaPayload,
  getTipologiaDescrizione,
  getTipologiaId
} from '../../../core/models/tipologia.model';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { TipologieService } from '../../../core/services/tipologie.service';

@Component({
  selector: 'app-tipologie-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDividerModule
  ],
  templateUrl: './tipologie-form.component.html'
})
export class TipologieFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tipologieService = inject(TipologieService);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly message = signal<UiMessage | null>(null);
  readonly item = signal<TipologiaDto | null>(null);
  readonly config = signal<TipologiaConfig>(TIPOLOGIE_CONFIG.cliente);

  readonly form = this.fb.nonNullable.group({
    descrizione: ['', [Validators.required, Validators.maxLength(100)]]
  });

  itemId: number | null = null;
  isEditMode = false;

  ngOnInit(): void {
    this.form.enable({ emitEvent: false });
    const kind = this.route.snapshot.paramMap.get('tipo') as TipologiaKind | null;
    if (!kind || !TIPOLOGIE_CONFIG[kind]) {
      this.router.navigate(['/anagrafici/tipologie']);
      return;
    }

    this.config.set(TIPOLOGIE_CONFIG[kind]);
    this.itemId = Number(this.route.snapshot.paramMap.get('id')) || null;
    this.isEditMode = this.itemId !== null;

    if (this.isEditMode && this.itemId !== null) {
      this.loadItem(this.itemId);
    }
  }

  save(): void {
    this.message.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message.set({
        type: 'danger',
        title: 'Dati non validi',
        detail: 'La descrizione è obbligatoria e non può superare 100 caratteri.'
      });
      return;
    }

    const config = this.config();
    const payload = buildTipologiaPayload(config, this.form.controls.descrizione.value);
    this.saving.set(true);

    if (this.isEditMode && this.itemId !== null) {
      const id = this.itemId;
      this.message.set({
        type: 'info',
        title: 'Salvataggio in corso',
        detail: `Sto aggiornando la ${config.singularTitle} sul database.`
      });

      this.tipologieService.update(config, id, payload)
        .pipe(
          switchMap(() => this.tipologieService.getById(config, id)),
          finalize(() => this.saving.set(false))
        )
        .subscribe({
          next: updated => {
            this.item.set(updated);
            this.form.patchValue({ descrizione: getTipologiaDescrizione(config, updated) });
            this.form.markAsPristine();
            this.form.enable({ emitEvent: false });
            this.message.set({
              type: 'success',
              title: 'Modifiche salvate',
              detail: `La ${config.singularTitle} è stata aggiornata correttamente.`
            });
          },
          error: error => this.setErrorMessage(error)
        });
      return;
    }

    this.tipologieService.create(config, payload)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: created => this.router.navigate(['/anagrafici/tipologie', config.kind, this.extractCreatedId(created)], { state: { created: true } }),
        error: error => this.setErrorMessage(error)
      });
  }

  resetForm(): void {
    this.message.set(null);
    this.form.enable({ emitEvent: false });
    const item = this.item();
    if (item) {
      this.form.patchValue({ descrizione: getTipologiaDescrizione(this.config(), item) });
    } else {
      this.form.reset({ descrizione: '' });
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  private loadItem(id: number): void {
    this.loading.set(true);
    this.tipologieService.getById(this.config(), id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: item => {
          this.item.set(item);
          this.form.patchValue({ descrizione: getTipologiaDescrizione(this.config(), item) });
          this.form.enable({ emitEvent: false });
        },
        error: error => this.setErrorMessage(error)
      });
  }

  private extractCreatedId(item: TipologiaDto): number {
    return getTipologiaId(this.config(), item);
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
