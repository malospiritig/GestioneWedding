namespace GestWeddApi.Domain.Entities;

public sealed class AnagraficaPersonale
{
    public int PersCodice { get; set; }
    public int PersTipo { get; set; }
    public string PersNomeCompleto { get; set; } = string.Empty;

    public TipologiaPersonale? TipologiaPersonale { get; set; }
}
