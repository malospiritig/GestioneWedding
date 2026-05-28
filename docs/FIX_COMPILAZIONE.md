# Fix compilazione

Questa versione include il contratto mancante:

```text
src/GestWeddApi/Application/Abstractions/Services/ICrudService.cs
```

Il namespace usato dai controller e dal service layer è:

```csharp
using GestWeddApi.Application.Abstractions.Services;
```

La connection string configurata è:

```json
"DbGestWeddConnection": "Server=DESKTOP-MAJIANO;Database=DbGestWedd;Trusted_Connection=True;Encrypt=Optional;TrustServerCertificate=True;MultipleActiveResultSets=True"
```
