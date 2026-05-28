# Correzione modalità modifica form

Questa versione rende esplicita la modalità modifica nelle maschere Angular.

## Comportamento implementato

Quando una pagina viene aperta con una rotta di modifica, ad esempio:

- `/anagrafici/clienti/:id/modifica`
- `/anagrafici/personale/:id/modifica`
- `/anagrafici/tipologie/:tipo/:id/modifica`
- `/richieste/matrimonio/:id/modifica`

la maschera:

1. carica il record tramite `GET by id`;
2. popola i campi del form;
3. abilita esplicitamente i controlli del form;
4. mostra l'avviso `Modalità modifica attiva`;
5. mostra il pulsante `Salva`;
6. al click su `Salva` esegue il `PUT` verso la Web API;
7. rilegge il record aggiornato;
8. mostra il messaggio `Modifiche salvate` senza uscire immediatamente dalla maschera.

## File principali modificati

- `clienti-form.component.ts/html`
- `personale-form.component.ts/html`
- `tipologie-form.component.ts/html`
- `richieste-matrimonio-form.component.ts/html`
