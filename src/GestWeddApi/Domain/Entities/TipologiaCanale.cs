namespace GestWeddApi.Domain.Entities;

public sealed class TipologiaCanale
{
    public int CanaCodice { get; set; }
    public string CanaDescrizione { get; set; } = string.Empty;

    public ICollection<RichiesteMatrimonio> RichiesteMatrimonio { get; set; } = new List<RichiesteMatrimonio>();
}
