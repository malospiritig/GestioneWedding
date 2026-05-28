# Modulo Funnel - GestWedd UI

Questa versione aggiunge alla UI Angular il modulo funzionale `Funnel`, separato dai menu `Anagrafici` e `Richieste`.

## Funzionalità aggiunte

### Menu Funnel

Rotta principale:

```text
/funnel
```

La pagina contiene due aree operative:

- Funnel
- Dettaglio funnel

### Gestione Funnel

Rotte:

```text
/funnel/gestione
/funnel/gestione/nuovo
/funnel/gestione/:id
/funnel/gestione/:id/modifica
```

Operazioni disponibili:

- visualizzazione elenco
- ricerca locale
- inserimento
- dettaglio
- modifica con pulsante Salva
- cancellazione con conferma
- creazione rapida dettaglio dal funnel selezionato

Endpoint usati:

```text
GET    /api/Funnel
GET    /api/Funnel/{funnCodice}
POST   /api/Funnel
PUT    /api/Funnel/{funnCodice}
DELETE /api/Funnel/{funnCodice}
```

### Gestione DettaglioFunnel

Rotte:

```text
/funnel/dettagli
/funnel/dettagli/nuovo
/funnel/dettagli/:dtFuCodice/:dtFuDetta
/funnel/dettagli/:dtFuCodice/:dtFuDetta/modifica
```

Operazioni disponibili:

- visualizzazione elenco
- ricerca locale
- inserimento
- dettaglio
- modifica con pulsante Salva
- cancellazione con conferma

Endpoint usati:

```text
GET    /api/DettaglioFunnel
GET    /api/DettaglioFunnel/{dtFuCodice}/{dtFuDetta}
POST   /api/DettaglioFunnel
PUT    /api/DettaglioFunnel/{dtFuCodice}/{dtFuDetta}
DELETE /api/DettaglioFunnel/{dtFuCodice}/{dtFuDetta}
```

## Note implementative

- Il menu principale della navbar contiene ora la voce `Funnel`.
- La homepage contiene un pulsante di accesso al menu Funnel.
- I form usano Reactive Forms.
- In modifica viene mostrato il pulsante `Salva`.
- Per `DettaglioFunnel` la chiave composta `dtFuCodice` + `dtFuDetta` è bloccata in modifica perché identifica il record nel path della Web API; restano modificabili `dtFuDataDett` e `dtFuStep`.
