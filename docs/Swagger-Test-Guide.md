# Test Swagger GestWeddApi

Avviare la Web API:

```bash
dotnet run --project src/GestWeddApi/GestWeddApi.csproj
```

Aprire:

```text
https://localhost:7099/swagger
```

Ordine consigliato per i test:

1. Inserire record nelle tipologie.
2. Inserire clienti e personale.
3. Inserire richieste matrimonio.
4. Inserire funnel.
5. Inserire dettaglio funnel.
6. Testare gli endpoint `GET /api/queries/*`.
