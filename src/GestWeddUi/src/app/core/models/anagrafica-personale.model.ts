export interface AnagraficaPersonaleCreateDto {
  persTipo: number;
  persNomeCompleto: string;
}

export type AnagraficaPersonaleUpdateDto = AnagraficaPersonaleCreateDto;

export interface AnagraficaPersonaleDto extends AnagraficaPersonaleCreateDto {
  persCodice: number;
}
