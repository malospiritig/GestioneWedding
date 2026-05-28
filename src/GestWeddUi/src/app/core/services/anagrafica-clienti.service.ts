import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AnagraficaClienteCreateDto, AnagraficaClienteDto, AnagraficaClienteUpdateDto } from '../models/anagrafica-cliente.model';

@Injectable({ providedIn: 'root' })
export class AnagraficaClientiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/AnagraficaClienti`;

  getAll(): Observable<AnagraficaClienteDto[]> {
    return this.http.get<AnagraficaClienteDto[]>(this.baseUrl);
  }

  getById(id: number): Observable<AnagraficaClienteDto> {
    return this.http.get<AnagraficaClienteDto>(`${this.baseUrl}/${id}`);
  }

  create(dto: AnagraficaClienteCreateDto): Observable<AnagraficaClienteDto> {
    return this.http.post<AnagraficaClienteDto>(this.baseUrl, dto);
  }

  update(id: number, dto: AnagraficaClienteUpdateDto): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
