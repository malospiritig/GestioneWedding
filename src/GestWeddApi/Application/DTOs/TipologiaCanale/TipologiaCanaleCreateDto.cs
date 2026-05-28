using System.ComponentModel.DataAnnotations;

namespace GestWeddApi.Application.DTOs.TipologiaCanale;

public sealed class TipologiaCanaleCreateDto
{
    [Required]
    [MaxLength(100)]
    public string CanaDescrizione { get; set; } = string.Empty;
}
