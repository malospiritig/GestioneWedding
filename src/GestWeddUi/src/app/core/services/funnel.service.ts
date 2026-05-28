import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FunnelCreateDto, FunnelDto, FunnelUpdateDto } from '../models/funnel.model';

@Injectable({ providedIn: 'root' })
export class FunnelService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/Funnel`;

  getAll(): Observable<FunnelDto[]> {
    return this.http.get<FunnelDto[]>(this.baseUrl);
  }

  getById(id: number): Observable<FunnelDto> {
    return this.http.get<FunnelDto>(`${this.baseUrl}/${id}`);
  }

  create(dto: FunnelCreateDto): Observable<FunnelDto> {
    return this.http.post<FunnelDto>(this.baseUrl, dto);
  }

  update(id: number, dto: FunnelUpdateDto): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
