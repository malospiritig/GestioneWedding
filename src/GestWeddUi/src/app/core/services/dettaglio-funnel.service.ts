import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DettaglioFunnelCreateDto, DettaglioFunnelDto, DettaglioFunnelUpdateDto } from '../models/funnel.model';

@Injectable({ providedIn: 'root' })
export class DettaglioFunnelService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/DettaglioFunnel`;

  getAll(): Observable<DettaglioFunnelDto[]> {
    return this.http.get<DettaglioFunnelDto[]>(this.baseUrl);
  }

  getById(dtFuCodice: number, dtFuDetta: number): Observable<DettaglioFunnelDto> {
    return this.http.get<DettaglioFunnelDto>(`${this.baseUrl}/${dtFuCodice}/${dtFuDetta}`);
  }

  create(dto: DettaglioFunnelCreateDto): Observable<DettaglioFunnelDto> {
    return this.http.post<DettaglioFunnelDto>(this.baseUrl, dto);
  }

  update(dtFuCodice: number, dtFuDetta: number, dto: DettaglioFunnelUpdateDto): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${dtFuCodice}/${dtFuDetta}`, dto);
  }

  delete(dtFuCodice: number, dtFuDetta: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${dtFuCodice}/${dtFuDetta}`);
  }
}
