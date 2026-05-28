namespace GestWeddApi.Domain.Entities;

public sealed class TipologiaPersonale
{
    public int TpersCodice { get; set; }
    public string TpersDescrizione { get; set; } = string.Empty;

    public ICollection<AnagraficaPersonale> AnagraficaPersonale { get; set; } = new List<AnagraficaPersonale>();
}
