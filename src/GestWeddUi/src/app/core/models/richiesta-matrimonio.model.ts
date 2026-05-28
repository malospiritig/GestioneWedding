export interface RichiestaMatrimonioCreateDto {
  riMaCliente: number;
  riMaTipo: number;
  riMaCana: number;
  riMaStatus: number;
  riMaDtRi: string;
  riMaDtEv: string;
  riMaLuogo?: string | null;
  riMaIndirizzo?: string | null;
}

export type RichiestaMatrimonioUpdateDto = RichiestaMatrimonioCreateDto;

export interface RichiestaMatrimonioDto extends RichiestaMatrimonioCreateDto {
  riMaCodice: number;
}
