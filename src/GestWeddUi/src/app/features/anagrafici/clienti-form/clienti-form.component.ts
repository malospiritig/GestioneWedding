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
import { AnagraficaClienteCreateDto, AnagraficaClienteDto } from '../../../core/models/anagrafica-cliente.model';
import { UiMessage } from '../../../core/models/api-result.model';
import { TipologiaClienteDto } from '../../../core/models/tipologia.model';
import { AnagraficaClientiService } from '../../../core/services/anagrafica-clienti.service';
import { GestWeddApiError } from '../../../core/services/api-error.interceptor';
import { TipologieService } from '../../../core/services/tipologie.service';

@Component({
  selector: 'app-clienti-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatDividerModule
  ],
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
      this.message.set({ type: 'danger', title: 'Dati non validi', detail: 'Controlla i campi obbligatori e i formati di CF, P.IVA, provincia ed email.' });
      return;
    }
    const dto = this.toDto();
    this.saving.set(true);
    if (this.isEditMode && this.clienteId !== null) {
      const id = this.clienteId;
      this.clientiService.update(id, dto)
        .pipe(switchMap(() => this.clientiService.getById(id)), finalize(() => this.saving.set(false)))
        .subscribe({
          next: updated => {
            this.cliente.set(updated);
            this.patchForm(updated);
            this.form.markAsPristine();
            this.message.set({ type: 'success', title: 'Modifiche salvate', detail: 'L\'anagrafica cliente è stata aggiornata correttamente.' });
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
    if (this.cliente()) { this.patchForm(this.cliente()!); }
    else { this.form.reset({ cliTipo: 0, cliNomeCompleto: '', cliCf: '', cliPiva: '', cliIndirizzo: '', cliProvincia: '', cliCap: '', cliDtNasc: '', cliLuogoNasc: '', cliContatto: '', cliEmail: '' }); }
  }

  isInvalid(controlName: string): boolean {
    const c = this.form.get(controlName);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  uppercase(controlName: string): void {
    const c = this.form.get(controlName);
    if (!c || typeof c.value !== 'string') return;
    c.setValue(c.value.toUpperCase(), { emitEvent: false });
  }

  private loadTipologie(): void {
    this.loadingLookups.set(true);
    this.tipologieService.getTipologieCliente()
      .pipe(finalize(() => this.loadingLookups.set(false)))
      .subscribe({ next: items => this.tipologieCliente.set(items), error: error => this.setErrorMessage(error) });
  }

  private loadCliente(id: number): void {
    this.loading.set(true);
    this.clientiService.getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({ next: c => { this.cliente.set(c); this.patchForm(c); this.form.enable({ emitEvent: false }); }, error: error => this.setErrorMessage(error) });
  }

  private patchForm(c: AnagraficaClienteDto): void {
    this.form.patchValue({ cliTipo: c.cliTipo, cliNomeCompleto: c.cliNomeCompleto ?? '', cliCf: c.cliCf ?? '', cliPiva: c.cliPiva ?? '', cliIndirizzo: c.cliIndirizzo ?? '', cliProvincia: c.cliProvincia ?? '', cliCap: c.cliCap ?? '', cliDtNasc: c.cliDtNasc ?? '', cliLuogoNasc: c.cliLuogoNasc ?? '', cliContatto: c.cliContatto ?? '', cliEmail: c.cliEmail ?? '' });
  }

  private toDto(): AnagraficaClienteCreateDto {
    const v = this.form.getRawValue();
    return { cliTipo: Number(v.cliTipo), cliNomeCompleto: v.cliNomeCompleto.trim(), cliCf: this.nullIfEmpty(v.cliCf?.toUpperCase()), cliPiva: this.nullIfEmpty(v.cliPiva), cliIndirizzo: this.nullIfEmpty(v.cliIndirizzo), cliProvincia: this.nullIfEmpty(v.cliProvincia?.toUpperCase()), cliCap: this.nullIfEmpty(v.cliCap), cliDtNasc: this.nullIfEmpty(v.cliDtNasc), cliLuogoNasc: this.nullIfEmpty(v.cliLuogoNasc), cliContatto: this.nullIfEmpty(v.cliContatto), cliEmail: this.nullIfEmpty(v.cliEmail) };
  }

  private nullIfEmpty(value: string | null | undefined): string | null {
    const n = value?.trim();
    return n ? n : null;
  }

  private setErrorMessage(error: unknown): void {
    const detail = error instanceof GestWeddApiError ? error.detail : 'Errore non previsto durante la comunicazione con la Web API.';
    this.message.set({ type: 'danger', title: 'Operazione non completata', detail });
  }
}
