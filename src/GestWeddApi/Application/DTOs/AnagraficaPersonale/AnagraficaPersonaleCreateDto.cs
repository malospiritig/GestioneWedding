using System.ComponentModel.DataAnnotations;

namespace GestWeddApi.Application.DTOs.AnagraficaPersonale;

public sealed class AnagraficaPersonaleCreateDto
{
    public int PersTipo { get; set; }

    [Required]
    [MaxLength(200)]
    public string PersNomeCompleto { get; set; } = string.Empty;
}
