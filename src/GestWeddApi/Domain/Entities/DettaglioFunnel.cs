namespace GestWeddApi.Domain.Entities;

public sealed class DettaglioFunnel
{
    public int DtFuCodice { get; set; }
    public int DtFuDetta { get; set; }
    public DateOnly DtFuDataDett { get; set; }
    public int DtFuStep { get; set; }

    public Funnel? Funnel { get; set; }
}
