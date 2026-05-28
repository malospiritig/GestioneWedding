namespace GestWeddApi.Application.DTOs.DettaglioFunnel;

public sealed class DettaglioFunnelDto
{
    public int DtFuCodice { get; set; }

    public int DtFuDetta { get; set; }

    public DateOnly DtFuDataDett { get; set; }

    public int DtFuStep { get; set; }
}
