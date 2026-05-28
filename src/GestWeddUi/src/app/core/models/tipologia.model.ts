export type TipologiaKind = 'canale' | 'cliente' | 'personale' | 'richiesta' | 'stato';

export interface TipologiaCanaleCreateDto {
  canaDescrizione: string;
}
export type TipologiaCanaleUpdateDto = TipologiaCanaleCreateDto;
export interface TipologiaCanaleDto extends TipologiaCanaleCreateDto {
  canaCodice: number;
}

export interface TipologiaClienteCreateDto {
  tcliDescrizione: string;
}
export type TipologiaClienteUpdateDto = TipologiaClienteCreateDto;
export interface TipologiaClienteDto extends TipologiaClienteCreateDto {
  tcliCodice: number;
}

export interface TipologiaPersonaleCreateDto {
  tpersDescrizione: string;
}
export type TipologiaPersonaleUpdateDto = TipologiaPersonaleCreateDto;
export interface TipologiaPersonaleDto extends TipologiaPersonaleCreateDto {
  tpersCodice: number;
}

export interface TipologiaRichiestaCreateDto {
  tricDescrizione: string;
}
export type TipologiaRichiestaUpdateDto = TipologiaRichiestaCreateDto;
export interface TipologiaRichiestaDto extends TipologiaRichiestaCreateDto {
  tricCodice: number;
}

export interface TipologiaStatoCreateDto {
  statDescrizione: string;
}
export type TipologiaStatoUpdateDto = TipologiaStatoCreateDto;
export interface TipologiaStatoDto extends TipologiaStatoCreateDto {
  statCodice: number;
}

export type TipologiaDto =
  | TipologiaCanaleDto
  | TipologiaClienteDto
  | TipologiaPersonaleDto
  | TipologiaRichiestaDto
  | TipologiaStatoDto;

export interface TipologiaPayload {
  [key: string]: string;
}

export interface TipologiaConfig {
  kind: TipologiaKind;
  title: string;
  singularTitle: string;
  description: string;
  endpoint: string;
  listRoute: string;
  icon: string;
  accentClass: string;
  idField: string;
  descriptionField: string;
}

export const TIPOLOGIE_CONFIG: Record<TipologiaKind, TipologiaConfig> = {
  canale: {
    kind: 'canale',
    title: 'Tipologia canale',
    singularTitle: 'canale',
    description: 'Canali di provenienza delle richieste matrimonio.',
    endpoint: 'TipologiaCanale',
    listRoute: '/anagrafici/tipologie/canale',
    icon: 'bi-diagram-3',
    accentClass: 'text-primary',
    idField: 'canaCodice',
    descriptionField: 'canaDescrizione'
  },
  cliente: {
    kind: 'cliente',
    title: 'Tipologia cliente',
    singularTitle: 'cliente',
    description: 'Classificazione dei clienti registrati in anagrafica.',
    endpoint: 'TipologiaCliente',
    listRoute: '/anagrafici/tipologie/cliente',
    icon: 'bi-person-badge',
    accentClass: 'text-success',
    idField: 'tcliCodice',
    descriptionField: 'tcliDescrizione'
  },
  personale: {
    kind: 'personale',
    title: 'Tipologia personale',
    singularTitle: 'personale',
    description: 'Ruoli e classificazioni dello staff operativo.',
    endpoint: 'TipologiaPersonale',
    listRoute: '/anagrafici/tipologie/personale',
    icon: 'bi-briefcase',
    accentClass: 'text-info',
    idField: 'tpersCodice',
    descriptionField: 'tpersDescrizione'
  },
  richiesta: {
    kind: 'richiesta',
    title: 'Tipologia richiesta',
    singularTitle: 'richiesta',
    description: 'Tipologie utilizzate per classificare le richieste matrimonio.',
    endpoint: 'TipologiaRichiesta',
    listRoute: '/anagrafici/tipologie/richiesta',
    icon: 'bi-card-checklist',
    accentClass: 'text-warning',
    idField: 'tricCodice',
    descriptionField: 'tricDescrizione'
  },
  stato: {
    kind: 'stato',
    title: 'Tipologia stato',
    singularTitle: 'stato',
    description: 'Stati operativi del ciclo di lavorazione.',
    endpoint: 'TipologiaStato',
    listRoute: '/anagrafici/tipologie/stato',
    icon: 'bi-flag',
    accentClass: 'text-danger',
    idField: 'statCodice',
    descriptionField: 'statDescrizione'
  }
};

export const TIPOLOGIE_LIST = Object.values(TIPOLOGIE_CONFIG);

export function getTipologiaId(config: TipologiaConfig, item: TipologiaDto | Record<string, unknown>): number {
  const values = item as Record<string, unknown>;
  return Number(values[config.idField]);
}

export function getTipologiaDescrizione(config: TipologiaConfig, item: TipologiaDto | Record<string, unknown>): string {
  const values = item as Record<string, unknown>;
  return String(values[config.descriptionField] ?? '');
}

export function buildTipologiaPayload(config: TipologiaConfig, descrizione: string): TipologiaPayload {
  return {
    [config.descriptionField]: descrizione.trim()
  };
}
