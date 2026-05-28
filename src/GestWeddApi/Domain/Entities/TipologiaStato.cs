namespace GestWeddApi.Domain.Entities;

public sealed class TipologiaStato
{
    public int StatCodice { get; set; }
    public string StatDescrizione { get; set; } = string.Empty;

    public ICollection<RichiesteMatrimonio> RichiesteMatrimonio { get; set; } = new List<RichiesteMatrimonio>();
}
