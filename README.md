# GestWedd - Web API .NET 10 con architettura domain-concentrica

Questa solution contiene **un solo progetto Web API** chiamato `GestWeddApi`, organizzato internamente a layer concentrici.

```text
GestWedd/
├─ GestWedd.sln
├─ database/
│  └─ DbGestWedd_Struttura.sql
├─ docs/
│  ├─ ARCHITETTURA.md
│  └─ Swagger-Test-Guide.md
└─ src/
   └─ GestWeddApi/
      ├─ Domain/                  # Entità pure
      ├─ Application/             # DTO, contratti, mapping
      ├─ Services/                # Service layer CRUD
      ├─ Infrastructure/          # EF Core, DbContext, Repository, LINQ query service
      └─ Presentation/            # Controller e middleware
```

## Funzionalità incluse

- Solution `GestWedd.sln`
- Progetto Web API `GestWeddApi`
- Controller-based Web API, non Minimal API
- Swagger UI per test da browser
- CRUD completo per tutte le 10 tabelle
- Entity Framework Core SQL Server
- LINQ usato nei repository e in `GestWeddQueryService`
- Repository pattern
- Service layer
- Unit of Work
- DTO Create/Update/Response
- Mapping manuale DTO/entity
- Fluent API per preservare nomi fisici SQL Server
- Gestione chiave composta per `DettaglioFunnel`
- Endpoint aggiuntivi `/api/queries/*` per query LINQ con join

## Avvio

```bash
cd GestWedd
dotnet restore GestWedd.sln
dotnet build GestWedd.sln
dotnet run --project src/GestWeddApi/GestWeddApi.csproj
```

Poi apri:

```text
https://localhost:7099/swagger
```

## Connection string

Modifica `src/GestWeddApi/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "GestWeddConnection": "Server=localhost;Database=DbGestWedd;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true"
  }
}
```
