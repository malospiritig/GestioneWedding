# GestWeddUi

Frontend Angular Bootstrap per la solution GestWedd.

## Funzionalità incluse

- Homepage con accesso unico al menu **Anagrafici**.
- Menu generale **Anagrafici** con:
  - Anagrafica clienti: elenco, dettaglio, nuovo, modifica, cancellazione.
  - Anagrafica personale: elenco, dettaglio, nuovo, modifica, cancellazione.
  - Tipologie: menu dedicato e CRUD completo per:
    - Tipologia canale
    - Tipologia cliente
    - Tipologia personale
    - Tipologia richiesta
    - Tipologia stato
- Bootstrap 5 e Bootstrap Icons.
- Reactive Forms.
- Servizi HTTP verso la Web API `GestWeddApi`.
- Proxy Angular verso la Web API.
- File `.esproj` per inserimento in Visual Studio 2026.

## Rotte principali

```text
/
/anagrafici
/anagrafici/clienti
/anagrafici/clienti/nuovo
/anagrafici/clienti/:id
/anagrafici/clienti/:id/modifica
/anagrafici/personale
/anagrafici/personale/nuovo
/anagrafici/personale/:id
/anagrafici/personale/:id/modifica
/anagrafici/tipologie
/anagrafici/tipologie/canale
/anagrafici/tipologie/canale/nuovo
/anagrafici/tipologie/canale/:id
/anagrafici/tipologie/canale/:id/modifica
```

Le stesse rotte sono disponibili per `cliente`, `personale`, `richiesta` e `stato`.

## Avvio

```bash
npm install
npm start
```

La UI parte su:

```text
http://localhost:4200
```

Il proxy è configurato in `proxy.conf.json` verso:

```text
https://localhost:7099
```

Se la Web API usa un'altra porta, modifica `proxy.conf.json`.

## Aggiornamento modulo Richieste

Questa versione aggiunge il menu `Richieste` nella homepage e nella navbar.

Rotte principali:

- `/richieste`
- `/richieste/matrimonio`
- `/richieste/matrimonio/nuovo`
- `/richieste/matrimonio/:id`
- `/richieste/matrimonio/:id/modifica`

Endpoint Web API usati:

- `GET /api/RichiesteMatrimonio`
- `GET /api/RichiesteMatrimonio/{id}`
- `POST /api/RichiesteMatrimonio`
- `PUT /api/RichiesteMatrimonio/{id}`
- `DELETE /api/RichiesteMatrimonio/{id}`

Lookup usati nel form richieste:

- `GET /api/AnagraficaClienti`
- `GET /api/TipologiaRichiesta`
- `GET /api/TipologiaCanale`
- `GET /api/TipologiaStato`

## Tema grafico Microsoft / Fluent

Questa versione usa una palette ispirata a Microsoft Fluent e Azure:

- blu principale `#0078d4`
- blu scuro `#005a9e` / `#004578`
- azzurro accento `#00a2ed`
- superfici chiare `#f3f8fd`, `#f8fbff`, `#ffffff`

Le personalizzazioni sono concentrate in `src/styles.css`, così puoi cambiare rapidamente il tema senza intervenire sui componenti Angular.

## Modulo Funnel

La UI include un menu dedicato `Funnel` con gestione completa delle tabelle:

- `Funnel`
  - elenco: `/funnel/gestione`
  - nuovo: `/funnel/gestione/nuovo`
  - dettaglio: `/funnel/gestione/:id`
  - modifica: `/funnel/gestione/:id/modifica`

- `DettaglioFunnel`
  - elenco: `/funnel/dettagli`
  - nuovo: `/funnel/dettagli/nuovo`
  - dettaglio: `/funnel/dettagli/:dtFuCodice/:dtFuDetta`
  - modifica: `/funnel/dettagli/:dtFuCodice/:dtFuDetta/modifica`

Endpoint Web API usati:

- `GET|POST /api/Funnel`
- `GET|PUT|DELETE /api/Funnel/{funnCodice}`
- `GET|POST /api/DettaglioFunnel`
- `GET|PUT|DELETE /api/DettaglioFunnel/{dtFuCodice}/{dtFuDetta}`

In modalità modifica i form mostrano il pulsante `Salva`. Per `DettaglioFunnel` la chiave composta è bloccata in modifica, mentre data dettaglio e step sono editabili.
