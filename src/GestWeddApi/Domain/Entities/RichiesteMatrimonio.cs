namespace GestWeddApi.Domain.Entities;

public sealed class RichiesteMatrimonio
{
    public int RiMaCodice { get; set; }
    public int RiMaCliente { get; set; }
    public int RiMaTipo { get; set; }
    public int RiMaCana { get; set; }
    public int RiMaStatus { get; set; }
    public DateOnly RiMaDtRi { get; set; }
    public DateOnly RiMaDtEv { get; set; }
    public string? RiMaLuogo { get; set; }
    public string? RiMaIndirizzo { get; set; }

    public AnagraficaClienti? Cliente { get; set; }
    public TipologiaRichiesta? TipologiaRichiesta { get; set; }
    public TipologiaCanale? TipologiaCanale { get; set; }
    public TipologiaStato? TipologiaStato { get; set; }
    public ICollection<Funnel> Funnel { get; set; } = new List<Funnel>();
}
