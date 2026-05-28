namespace GestWeddApi.Application.DTOs.Queries;

public sealed class FunnelDettaglioDto
{
    public int FunnCodice { get; set; }
    public int RiMaCodice { get; set; }
    public int TipoFunnel { get; set; }
    public int Dettaglio { get; set; }
    public DateOnly DataDettaglio { get; set; }
    public int Step { get; set; }
}
