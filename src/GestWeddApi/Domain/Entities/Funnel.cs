namespace GestWeddApi.Domain.Entities;

public sealed class Funnel
{
    public int FunnCodice { get; set; }
    public int FunnRiMaCodice { get; set; }
    public int FunnTipoFunnel { get; set; }

    public RichiesteMatrimonio? RichiestaMatrimonio { get; set; }
    public ICollection<DettaglioFunnel> DettagliFunnel { get; set; } = new List<DettaglioFunnel>();
}
