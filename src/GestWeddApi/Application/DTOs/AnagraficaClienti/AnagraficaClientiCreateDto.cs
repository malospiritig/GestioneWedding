using System.ComponentModel.DataAnnotations;

namespace GestWeddApi.Application.DTOs.AnagraficaClienti;

public sealed class AnagraficaClientiCreateDto
{
    public int CliTipo { get; set; }

    [Required]
    [MaxLength(200)]
    public string CliNomeCompleto { get; set; } = string.Empty;

    [MaxLength(16)]
    public string? CliCf { get; set; }

    [MaxLength(11)]
    public string? CliPiva { get; set; }

    [MaxLength(250)]
    public string? CliIndirizzo { get; set; }

    [MaxLength(2)]
    public string? CliProvincia { get; set; }

    [MaxLength(10)]
    public string? CliCap { get; set; }

    public DateOnly? CliDtNasc { get; set; }

    [MaxLength(100)]
    public string? CliLuogoNasc { get; set; }

    [MaxLength(50)]
    public string? CliContatto { get; set; }

    [MaxLength(320)]
    public string? CliEmail { get; set; }
}
