import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RichiestaMatrimonioCreateDto, RichiestaMatrimonioDto, RichiestaMatrimonioUpdateDto } from '../models/richiesta-matrimonio.model';

@Injectable({ providedIn: 'root' })
export class RichiesteMatrimonioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/RichiesteMatrimonio`;

  getAll(): Observable<RichiestaMatrimonioDto[]> {
    return this.http.get<RichiestaMatrimonioDto[]>(this.baseUrl);
  }

  getById(id: number): Observable<RichiestaMatrimonioDto> {
    return this.http.get<RichiestaMatrimonioDto>(`${this.baseUrl}/${id}`);
  }

  create(dto: RichiestaMatrimonioCreateDto): Observable<RichiestaMatrimonioDto> {
    return this.http.post<RichiestaMatrimonioDto>(this.baseUrl, dto);
  }

  update(id: number, dto: RichiestaMatrimonioUpdateDto): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
