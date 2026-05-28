# Architettura concentrica della Web API GestWedd

La solution ha un solo progetto eseguibile, `GestWeddApi`, ma il codice è organizzato per layer logici.

```text
Presentation
    ↓ usa
Services
    ↓ usa
Application
    ↓ usa
Domain

Infrastructure implementa i contratti di Application usando EF Core e SQL Server.
```

## Layer

### Domain

Contiene le entità del database come modello di dominio. Non dipende da EF Core, ASP.NET Core, Swagger o SQL Server.

### Application

Contiene DTO, interfacce di repository/service, contratti di query e mapping DTO/entity.

### Services

Contiene il service layer CRUD. I controller non accedono direttamente ai repository.

### Infrastructure

Contiene `GestWeddDbContext`, configurazioni Fluent API, repository EF Core, Unit of Work e query service LINQ.

### Presentation

Contiene controller REST e middleware di gestione errori.

## Repository e LINQ

I repository sono in:

```text
src/GestWeddApi/Infrastructure/Repositories
```

Il repository base espone `Query()` come `IQueryable<TEntity>` e usa LINQ con `AsNoTracking`, `Where`, `OrderBy`, `Select` e `ToListAsync`.

Le query aggregate sono in:

```text
src/GestWeddApi/Infrastructure/Queries/GestWeddQueryService.cs
```
