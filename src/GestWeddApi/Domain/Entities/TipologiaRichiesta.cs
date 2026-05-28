namespace GestWeddApi.Domain.Entities;

public sealed class TipologiaRichiesta
{
    public int TricCodice { get; set; }
    public string TricDescrizione { get; set; } = string.Empty;

    public ICollection<RichiesteMatrimonio> RichiesteMatrimonio { get; set; } = new List<RichiesteMatrimonio>();
}
