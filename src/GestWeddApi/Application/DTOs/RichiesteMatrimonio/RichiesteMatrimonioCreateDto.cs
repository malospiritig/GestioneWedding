using System.ComponentModel.DataAnnotations;

namespace GestWeddApi.Application.DTOs.RichiesteMatrimonio;

public sealed class RichiesteMatrimonioCreateDto
{
    public int RiMaCliente { get; set; }

    public int RiMaTipo { get; set; }

    public int RiMaCana { get; set; }

    public int RiMaStatus { get; set; }

    public DateOnly RiMaDtRi { get; set; }

    public DateOnly RiMaDtEv { get; set; }

    [MaxLength(150)]
    public string? RiMaLuogo { get; set; }

    [MaxLength(250)]
    public string? RiMaIndirizzo { get; set; }
}
