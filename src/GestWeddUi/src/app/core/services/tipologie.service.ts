import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  TIPOLOGIE_CONFIG,
  TipologiaClienteDto,
  TipologiaConfig,
  TipologiaDto,
  TipologiaPayload,
  TipologiaPersonaleDto,
  getTipologiaDescrizione
} from '../models/tipologia.model';

@Injectable({ providedIn: 'root' })
export class TipologieService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  getAll(config: TipologiaConfig): Observable<TipologiaDto[]> {
    return this.http.get<TipologiaDto[]>(`${this.baseUrl}/${config.endpoint}`).pipe(
      map(items => [...items].sort((a, b) => getTipologiaDescrizione(config, a).localeCompare(getTipologiaDescrizione(config, b), 'it')))
    );
  }

  getById(config: TipologiaConfig, id: number): Observable<TipologiaDto> {
    return this.http.get<TipologiaDto>(`${this.baseUrl}/${config.endpoint}/${id}`);
  }

  create(config: TipologiaConfig, dto: TipologiaPayload): Observable<TipologiaDto> {
    return this.http.post<TipologiaDto>(`${this.baseUrl}/${config.endpoint}`, dto);
  }

  update(config: TipologiaConfig, id: number, dto: TipologiaPayload): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${config.endpoint}/${id}`, dto);
  }

  delete(config: TipologiaConfig, id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${config.endpoint}/${id}`);
  }

  getTipologieCliente(): Observable<TipologiaClienteDto[]> {
    return this.getAll(TIPOLOGIE_CONFIG.cliente) as Observable<TipologiaClienteDto[]>;
  }

  getTipologiePersonale(): Observable<TipologiaPersonaleDto[]> {
    return this.getAll(TIPOLOGIE_CONFIG.personale) as Observable<TipologiaPersonaleDto[]>;
  }
}
