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
import { UiMessage } from '../../../core/models/api-result.model';
import { FunnelCreateDto, FunnelDto } from '../../../core/models/funnel.model';
import { RichiestaMatrimonioDto } from '../../../core/models/richiesta-matrimonio.model';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { FunnelService } from '../../../core/services/funnel.service';
import { RichiesteMatrimonioService } from '../../../core/services/richieste-matrimonio.service';

@Component({
  selector: 'app-funnel-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDividerModule
  ],
  templateUrl: './funnel-form.component.html'
})
export class FunnelFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly funnelService = inject(FunnelService);
  private readonly richiesteService = inject(RichiesteMatrimonioService);

  readonly loading = signal(false);
  readonly loadingLookups = signal(false);
  readonly saving = signal(false);
  readonly richieste = signal<RichiestaMatrimonioDto[]>([]);
  readonly message = signal<UiMessage | null>(null);
  readonly funnel = signal<FunnelDto | null>(null);

  readonly funnelId = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly isEditMode = this.funnelId !== null;

  readonly form = this.fb.nonNullable.group({
    funnRiMaCodice: [0, [Validators.required, Validators.min(1)]],
    funnTipoFunnel: [1, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    this.form.enable({ emitEvent: false });
    this.loadLookups();
    if (this.isEditMode && this.funnelId !== null) {
      this.loadFunnel(this.funnelId);
    }
  }

  save(): void {
    this.message.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message.set({
        type: 'danger',
        title: 'Dati non validi',
        detail: 'Seleziona una richiesta matrimonio e indica un tipo funnel valido.'
      });
      return;
    }

    const dto = this.toDto();
    this.saving.set(true);

    if (this.isEditMode && this.funnelId !== null) {
      const id = this.funnelId;
      this.message.set({
        type: 'info',
        title: 'Salvataggio in corso',
        detail: 'Sto aggiornando il funnel sul database.'
      });

      this.funnelService.update(id, dto)
        .pipe(
          switchMap(() => this.funnelService.getById(id)),
          finalize(() => this.saving.set(false))
        )
        .subscribe({
          next: updated => {
            this.funnel.set(updated);
            this.patchForm(updated);
            this.form.markAsPristine();
            this.form.enable({ emitEvent: false });
            this.message.set({
              type: 'success',
              title: 'Modifiche salvate',
              detail: 'Il funnel è stato aggiornato correttamente.'
            });
          },
          error: error => this.setErrorMessage(error)
        });
      return;
    }

    this.funnelService.create(dto)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: created => this.router.navigate(['/funnel/gestione', created.funnCodice], { state: { created: true } }),
        error: error => this.setErrorMessage(error)
      });
  }

  resetForm(): void {
    this.message.set(null);
    this.form.enable({ emitEvent: false });
    if (this.funnel()) {
      this.patchForm(this.funnel()!);
    } else {
      this.form.reset({ funnRiMaCodice: 0, funnTipoFunnel: 1 });
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  getRichiestaLabel(id: number): string {
    const richiesta = this.richieste().find(item => item.riMaCodice === id);
    if (!richiesta) {
      return `Richiesta #${id}`;
    }

    return `#${richiesta.riMaCodice} · Evento ${richiesta.riMaDtEv}${richiesta.riMaLuogo ? ' · ' + richiesta.riMaLuogo : ''}`;
  }

  private loadLookups(): void {
    this.loadingLookups.set(true);
    forkJoin({ richieste: this.richiesteService.getAll() })
      .pipe(finalize(() => this.loadingLookups.set(false)))
      .subscribe({
        next: result => this.richieste.set([...result.richieste].sort((a, b) => b.riMaCodice - a.riMaCodice)),
        error: error => this.setErrorMessage(error)
      });
  }

  private loadFunnel(id: number): void {
    this.loading.set(true);
    this.funnelService.getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: funnel => {
          this.funnel.set(funnel);
          this.patchForm(funnel);
          this.form.enable({ emitEvent: false });
        },
        error: error => this.setErrorMessage(error)
      });
  }

  private patchForm(funnel: FunnelDto): void {
    this.form.patchValue({
      funnRiMaCodice: funnel.funnRiMaCodice,
      funnTipoFunnel: funnel.funnTipoFunnel
    });
  }

  private toDto(): FunnelCreateDto {
    const value = this.form.getRawValue();
    return {
      funnRiMaCodice: Number(value.funnRiMaCodice),
      funnTipoFunnel: Number(value.funnTipoFunnel)
    };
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
