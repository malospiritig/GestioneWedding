namespace GestWeddApi.Application.DTOs.AnagraficaClienti;

public sealed class AnagraficaClientiDto
{
    public int CliCodice { get; set; }

    public int CliTipo { get; set; }

    public string CliNomeCompleto { get; set; } = string.Empty;

    public string? CliCf { get; set; }

    public string? CliPiva { get; set; }

    public string? CliIndirizzo { get; set; }

    public string? CliProvincia { get; set; }

    public string? CliCap { get; set; }

    public DateOnly? CliDtNasc { get; set; }

    public string? CliLuogoNasc { get; set; }

    public string? CliContatto { get; set; }

    public string? CliEmail { get; set; }
}
