using System.ComponentModel.DataAnnotations;

namespace GestWeddApi.Application.DTOs.TipologiaRichiesta;

public sealed class TipologiaRichiestaCreateDto
{
    [Required]
    [MaxLength(100)]
    public string TricDescrizione { get; set; } = string.Empty;
}
