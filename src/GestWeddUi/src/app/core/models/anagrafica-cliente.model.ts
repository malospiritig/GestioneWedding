export interface AnagraficaClienteCreateDto {
  cliTipo: number;
  cliNomeCompleto: string;
  cliCf?: string | null;
  cliPiva?: string | null;
  cliIndirizzo?: string | null;
  cliProvincia?: string | null;
  cliCap?: string | null;
  cliDtNasc?: string | null;
  cliLuogoNasc?: string | null;
  cliContatto?: string | null;
  cliEmail?: string | null;
}

export type AnagraficaClienteUpdateDto = AnagraficaClienteCreateDto;

export interface AnagraficaClienteDto extends AnagraficaClienteCreateDto {
  cliCodice: number;
}
