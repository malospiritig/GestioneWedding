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
import { DettaglioFunnelCreateDto, DettaglioFunnelDto, DettaglioFunnelUpdateDto, FunnelDto } from '../../../core/models/funnel.model';
import { DettaglioFunnelService } from '../../../core/services/dettaglio-funnel.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { FunnelService } from '../../../core/services/funnel.service';

@Component({
  selector: 'app-dettaglio-funnel-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDividerModule
  ],
  templateUrl: './dettaglio-funnel-form.component.html'
})
export class DettaglioFunnelFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dettaglioService = inject(DettaglioFunnelService);
  private readonly funnelService = inject(FunnelService);

  readonly loading = signal(false);
  readonly loadingLookups = signal(false);
  readonly saving = signal(false);
  readonly funnels = signal<FunnelDto[]>([]);
  readonly message = signal<UiMessage | null>(null);
  readonly dettaglio = signal<DettaglioFunnelDto | null>(null);

  readonly dtFuCodice = Number(this.route.snapshot.paramMap.get('dtFuCodice')) || null;
  readonly dtFuDetta = Number(this.route.snapshot.paramMap.get('dtFuDetta')) || null;
  readonly isEditMode = this.dtFuCodice !== null && this.dtFuDetta !== null;

  readonly form = this.fb.nonNullable.group({
    dtFuCodice: [0, [Validators.required, Validators.min(1)]],
    dtFuDetta: [1, [Validators.required, Validators.min(1)]],
    dtFuDataDett: ['', [Validators.required]],
    dtFuStep: [1, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    this.form.enable({ emitEvent: false });
    this.loadLookups();

    if (this.isEditMode && this.dtFuCodice !== null && this.dtFuDetta !== null) {
      this.loadDettaglio(this.dtFuCodice, this.dtFuDetta);
      this.form.controls.dtFuCodice.disable({ emitEvent: false });
      this.form.controls.dtFuDetta.disable({ emitEvent: false });
    } else {
      const today = new Date().toISOString().slice(0, 10);
      const preselectedFunnel = Number(this.route.snapshot.queryParamMap.get('funnel')) || 0;
      this.form.patchValue({ dtFuCodice: preselectedFunnel, dtFuDataDett: today });
    }
  }

  save(): void {
    this.message.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message.set({
        type: 'danger',
        title: 'Dati non validi',
        detail: 'Seleziona il funnel, indica il progressivo, la data dettaglio e lo step.'
      });
      return;
    }

    this.saving.set(true);

    if (this.isEditMode && this.dtFuCodice !== null && this.dtFuDetta !== null) {
      const dto = this.toUpdateDto();
      const codice = this.dtFuCodice;
      const detta = this.dtFuDetta;
      this.message.set({
        type: 'info',
        title: 'Salvataggio in corso',
        detail: 'Sto aggiornando il dettaglio funnel sul database.'
      });

      this.dettaglioService.update(codice, detta, dto)
        .pipe(
          switchMap(() => this.dettaglioService.getById(codice, detta)),
          finalize(() => this.saving.set(false))
        )
        .subscribe({
          next: updated => {
            this.dettaglio.set(updated);
            this.patchForm(updated);
            this.form.controls.dtFuCodice.disable({ emitEvent: false });
            this.form.controls.dtFuDetta.disable({ emitEvent: false });
            this.form.markAsPristine();
            this.message.set({
              type: 'success',
              title: 'Modifiche salvate',
              detail: 'Il dettaglio funnel è stato aggiornato correttamente.'
            });
          },
          error: error => this.setErrorMessage(error)
        });
      return;
    }

    this.dettaglioService.create(this.toCreateDto())
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: created => this.router.navigate(['/funnel/dettagli', created.dtFuCodice, created.dtFuDetta], { state: { created: true } }),
        error: error => this.setErrorMessage(error)
      });
  }

  resetForm(): void {
    this.message.set(null);
    if (this.dettaglio()) {
      this.patchForm(this.dettaglio()!);
      this.form.controls.dtFuCodice.disable({ emitEvent: false });
      this.form.controls.dtFuDetta.disable({ emitEvent: false });
    } else {
      const today = new Date().toISOString().slice(0, 10);
      this.form.enable({ emitEvent: false });
      this.form.reset({ dtFuCodice: 0, dtFuDetta: 1, dtFuDataDett: today, dtFuStep: 1 });
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  getFunnelLabel(id: number): string {
    const funnel = this.funnels().find(item => item.funnCodice === id);
    if (!funnel) {
      return `Funnel #${id}`;
    }

    return `#${funnel.funnCodice} · Richiesta #${funnel.funnRiMaCodice} · Tipo ${funnel.funnTipoFunnel}`;
  }

  private loadLookups(): void {
    this.loadingLookups.set(true);
    forkJoin({ funnels: this.funnelService.getAll() })
      .pipe(finalize(() => this.loadingLookups.set(false)))
      .subscribe({
        next: result => this.funnels.set([...result.funnels].sort((a, b) => b.funnCodice - a.funnCodice)),
        error: error => this.setErrorMessage(error)
      });
  }

  private loadDettaglio(dtFuCodice: number, dtFuDetta: number): void {
    this.loading.set(true);
    this.dettaglioService.getById(dtFuCodice, dtFuDetta)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: dettaglio => {
          this.dettaglio.set(dettaglio);
          this.patchForm(dettaglio);
          this.form.controls.dtFuCodice.disable({ emitEvent: false });
          this.form.controls.dtFuDetta.disable({ emitEvent: false });
        },
        error: error => this.setErrorMessage(error)
      });
  }

  private patchForm(dettaglio: DettaglioFunnelDto): void {
    this.form.patchValue({
      dtFuCodice: dettaglio.dtFuCodice,
      dtFuDetta: dettaglio.dtFuDetta,
      dtFuDataDett: dettaglio.dtFuDataDett,
      dtFuStep: dettaglio.dtFuStep
    });
  }

  private toCreateDto(): DettaglioFunnelCreateDto {
    const value = this.form.getRawValue();
    return {
      dtFuCodice: Number(value.dtFuCodice),
      dtFuDetta: Number(value.dtFuDetta),
      dtFuDataDett: value.dtFuDataDett,
      dtFuStep: Number(value.dtFuStep)
    };
  }

  private toUpdateDto(): DettaglioFunnelUpdateDto {
    const value = this.form.getRawValue();
    return {
      dtFuDataDett: value.dtFuDataDett,
      dtFuStep: Number(value.dtFuStep)
    };
  }

  private setErrorMessage(error: unknown): void {
    const detail = error instanceof GestWeddApiError
      ? error.detail
      : 'Errore non previsto durante la comunicazione con la Web API.';

    this.message.set({ type: 'danger', title: 'Operazione non completata', detail });
  }
}
