namespace GestWeddApi.Application.DTOs.RichiesteMatrimonio;

public sealed class RichiesteMatrimonioDto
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
}
