namespace GestWeddApi.Domain.Entities;

public sealed class AnagraficaClienti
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

    public TipologiaCliente? TipologiaCliente { get; set; }
    public ICollection<RichiesteMatrimonio> RichiesteMatrimonio { get; set; } = new List<RichiesteMatrimonio>();
}
