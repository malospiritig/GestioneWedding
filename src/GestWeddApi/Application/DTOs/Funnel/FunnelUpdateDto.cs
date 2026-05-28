using System.ComponentModel.DataAnnotations;

namespace GestWeddApi.Application.DTOs.Funnel;

public sealed class FunnelUpdateDto
{
    public int FunnRiMaCodice { get; set; }

    public int FunnTipoFunnel { get; set; }
}
