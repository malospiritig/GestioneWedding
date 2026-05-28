import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AnagraficaPersonaleCreateDto, AnagraficaPersonaleDto, AnagraficaPersonaleUpdateDto } from '../models/anagrafica-personale.model';

@Injectable({ providedIn: 'root' })
export class AnagraficaPersonaleService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/AnagraficaPersonale`;

  getAll(): Observable<AnagraficaPersonaleDto[]> {
    return this.http.get<AnagraficaPersonaleDto[]>(this.baseUrl);
  }

  getById(id: number): Observable<AnagraficaPersonaleDto> {
    return this.http.get<AnagraficaPersonaleDto>(`${this.baseUrl}/${id}`);
  }

  create(dto: AnagraficaPersonaleCreateDto): Observable<AnagraficaPersonaleDto> {
    return this.http.post<AnagraficaPersonaleDto>(this.baseUrl, dto);
  }

  update(id: number, dto: AnagraficaPersonaleUpdateDto): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
