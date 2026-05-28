import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, switchMap } from 'rxjs';
import { AnagraficaClienteCreateDto, AnagraficaClienteDto } from '../../../core/models/anagrafica-cliente.model';
import { UiMessage } from '../../../core/models/api-result.model';
import { TipologiaClienteDto } from '../../../core/models/tipologia.model';
import { AnagraficaClientiService } from '../../../core/services/anagrafica-clienti.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { TipologieService } from '../../../core/services/tipologie.service';

@Component({
  selector: 'app-clienti-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './clienti-form.component.html'
})
export class ClientiFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly clientiService = inject(AnagraficaClientiService);
  private readonly tipologieService = inject(TipologieService);

  readonly loading = signal(false);
  readonly loadingLookups = signal(false);
  readonly saving = signal(false);
  readonly tipologieCliente = signal<TipologiaClienteDto[]>([]);
  readonly message = signal<UiMessage | null>(null);
  readonly cliente = signal<AnagraficaClienteDto | null>(null);

  readonly clienteId = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly isEditMode = this.clienteId !== null;

  readonly form = this.fb.nonNullable.group({
    cliTipo: [0, [Validators.required, Validators.min(1)]],
    cliNomeCompleto: ['', [Validators.required, Validators.maxLength(200)]],
    cliCf: ['', [Validators.maxLength(16), Validators.pattern(/^[A-Z0-9]{16}$/)]],
    cliPiva: ['', [Validators.maxLength(11), Validators.pattern(/^[0-9]{11}$/)]],
    cliIndirizzo: ['', [Validators.maxLength(250)]],
    cliProvincia: ['', [Validators.maxLength(2), Validators.pattern(/^[A-Z]{0,2}$/)]],
    cliCap: ['', [Validators.maxLength(10)]],
    cliDtNasc: [''],
    cliLuogoNasc: ['', [Validators.maxLength(100)]],
    cliContatto: ['', [Validators.maxLength(50)]],
    cliEmail: ['', [Validators.email, Validators.maxLength(320)]]
  });

  ngOnInit(): void {
    this.form.enable({ emitEvent: false });
    this.loadTipologie();
    if (this.isEditMode && this.clienteId !== null) {
      this.loadCliente(this.clienteId);
    }
  }

  save(): void {
    this.message.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message.set({
        type: 'danger',
        title: 'Dati non validi',
        detail: 'Controlla i campi obbligatori e i formati di codice fiscale, partita IVA, provincia ed email.'
      });
      return;
    }

    const dto = this.toDto();
    this.saving.set(true);

    if (this.isEditMode && this.clienteId !== null) {
      const id = this.clienteId;
      this.message.set({
        type: 'info',
        title: 'Salvataggio in corso',
        detail: 'Sto aggiornando l’anagrafica cliente sul database.'
      });

      this.clientiService.update(id, dto)
        .pipe(
          switchMap(() => this.clientiService.getById(id)),
          finalize(() => this.saving.set(false))
        )
        .subscribe({
          next: updated => {
            this.cliente.set(updated);
            this.patchForm(updated);
            this.form.markAsPristine();
            this.form.enable({ emitEvent: false });
            this.message.set({
              type: 'success',
              title: 'Modifiche salvate',
              detail: 'L’anagrafica cliente è stata aggiornata correttamente.'
            });
          },
          error: error => this.setErrorMessage(error)
        });
      return;
    }

    this.clientiService.create(dto)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: created => this.router.navigate(['/anagrafici/clienti', created.cliCodice], { state: { created: true } }),
        error: error => this.setErrorMessage(error)
      });
  }

  resetForm(): void {
    this.message.set(null);
    this.form.enable({ emitEvent: false });
    if (this.cliente()) {
      this.patchForm(this.cliente()!);
    } else {
      this.form.reset({
        cliTipo: 0,
        cliNomeCompleto: '',
        cliCf: '',
        cliPiva: '',
        cliIndirizzo: '',
        cliProvincia: '',
        cliCap: '',
        cliDtNasc: '',
        cliLuogoNasc: '',
        cliContatto: '',
        cliEmail: ''
      });
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  uppercase(controlName: string): void {
    const control = this.form.get(controlName);
    if (!control || typeof control.value !== 'string') {
      return;
    }
    control.setValue(control.value.toUpperCase(), { emitEvent: false });
  }

  private loadTipologie(): void {
    this.loadingLookups.set(true);
    this.tipologieService.getTipologieCliente()
      .pipe(finalize(() => this.loadingLookups.set(false)))
      .subscribe({
        next: items => this.tipologieCliente.set(items),
        error: error => this.setErrorMessage(error)
      });
  }

  private loadCliente(id: number): void {
    this.loading.set(true);
    this.clientiService.getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: cliente => {
          this.cliente.set(cliente);
          this.patchForm(cliente);
          this.form.enable({ emitEvent: false });
        },
        error: error => this.setErrorMessage(error)
      });
  }

  private patchForm(cliente: AnagraficaClienteDto): void {
    this.form.patchValue({
      cliTipo: cliente.cliTipo,
      cliNomeCompleto: cliente.cliNomeCompleto ?? '',
      cliCf: cliente.cliCf ?? '',
      cliPiva: cliente.cliPiva ?? '',
      cliIndirizzo: cliente.cliIndirizzo ?? '',
      cliProvincia: cliente.cliProvincia ?? '',
      cliCap: cliente.cliCap ?? '',
      cliDtNasc: cliente.cliDtNasc ?? '',
      cliLuogoNasc: cliente.cliLuogoNasc ?? '',
      cliContatto: cliente.cliContatto ?? '',
      cliEmail: cliente.cliEmail ?? ''
    });
  }

  private toDto(): AnagraficaClienteCreateDto {
    const value = this.form.getRawValue();
    return {
      cliTipo: Number(value.cliTipo),
      cliNomeCompleto: value.cliNomeCompleto.trim(),
      cliCf: this.nullIfEmpty(value.cliCf?.toUpperCase()),
      cliPiva: this.nullIfEmpty(value.cliPiva),
      cliIndirizzo: this.nullIfEmpty(value.cliIndirizzo),
      cliProvincia: this.nullIfEmpty(value.cliProvincia?.toUpperCase()),
      cliCap: this.nullIfEmpty(value.cliCap),
      cliDtNasc: this.nullIfEmpty(value.cliDtNasc),
      cliLuogoNasc: this.nullIfEmpty(value.cliLuogoNasc),
      cliContatto: this.nullIfEmpty(value.cliContatto),
      cliEmail: this.nullIfEmpty(value.cliEmail)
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
