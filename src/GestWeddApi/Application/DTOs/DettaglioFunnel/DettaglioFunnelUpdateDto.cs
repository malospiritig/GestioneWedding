using System.ComponentModel.DataAnnotations;

namespace GestWeddApi.Application.DTOs.DettaglioFunnel;

public sealed class DettaglioFunnelUpdateDto
{
    public DateOnly DtFuDataDett { get; set; }

    public int DtFuStep { get; set; }
}
