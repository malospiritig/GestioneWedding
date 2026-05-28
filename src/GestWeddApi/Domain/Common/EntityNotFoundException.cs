namespace GestWeddApi.Domain.Common;

public sealed class EntityNotFoundException : Exception
{
    public EntityNotFoundException(string entityName, string key)
        : base($"Entità '{entityName}' non trovata. Chiave: {key}.")
    {
    }
}
