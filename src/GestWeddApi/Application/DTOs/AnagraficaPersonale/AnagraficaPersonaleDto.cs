namespace GestWeddApi.Application.DTOs.AnagraficaPersonale;

public sealed class AnagraficaPersonaleDto
{
    public int PersCodice { get; set; }

    public int PersTipo { get; set; }

    public string PersNomeCompleto { get; set; } = string.Empty;
}
