export interface FunnelCreateDto {
  funnRiMaCodice: number;
  funnTipoFunnel: number;
}

export type FunnelUpdateDto = FunnelCreateDto;

export interface FunnelDto extends FunnelCreateDto {
  funnCodice: number;
}

export interface DettaglioFunnelCreateDto {
  dtFuCodice: number;
  dtFuDetta: number;
  dtFuDataDett: string;
  dtFuStep: number;
}

export interface DettaglioFunnelUpdateDto {
  dtFuDataDett: string;
  dtFuStep: number;
}

export interface DettaglioFunnelDto extends DettaglioFunnelCreateDto {}
