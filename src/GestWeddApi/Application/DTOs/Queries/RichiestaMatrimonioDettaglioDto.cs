namespace GestWeddApi.Application.DTOs.Queries;

public sealed class RichiestaMatrimonioDettaglioDto
{
    public int RiMaCodice { get; set; }
    public string Cliente { get; set; } = string.Empty;
    public string TipoRichiesta { get; set; } = string.Empty;
    public string Canale { get; set; } = string.Empty;
    public string Stato { get; set; } = string.Empty;
    public DateOnly DataRichiesta { get; set; }
    public DateOnly DataEvento { get; set; }
    public string? Luogo { get; set; }
    public string? Indirizzo { get; set; }
}
