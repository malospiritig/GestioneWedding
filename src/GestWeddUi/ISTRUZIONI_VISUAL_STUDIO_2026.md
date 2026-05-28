# Inserimento in Visual Studio 2026

1. Copia la cartella `GestWeddUi` dentro la solution:

```text
GestWedd/
└── src/
    ├── GestWeddApi/
    └── GestWeddUi/
```

2. In Visual Studio 2026 apri `GestWedd.sln`.
3. Clic destro sulla solution > **Add** > **Existing Project...**.
4. Seleziona:

```text
src\GestWeddUi\GestWeddUi.esproj
```

5. Da terminale, dentro `src\GestWeddUi`, esegui:

```bash
npm install
```

6. Configura l'avvio multiplo della solution:

| Progetto | Azione |
|---|---|
| GestWeddApi | Start |
| GestWeddUi | Start |

7. Verifica `proxy.conf.json`. Deve puntare alla porta reale della Web API.

Esempio:

```json
{
  "/api": {
    "target": "https://localhost:7099",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  },
  "/swagger": {
    "target": "https://localhost:7099",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

8. Avvia con F5.

La Web API deve essere raggiungibile, ad esempio:

```text
https://localhost:7099/swagger
```

La UI sarà disponibile su:

```text
http://localhost:4200
```

## Nuovo modulo Richieste

Dopo l'avvio da Visual Studio 2026, aprire:

```text
http://localhost:4200/richieste
```

Da qui è disponibile la gestione completa della tabella `RichiesteMatrimonio`.
