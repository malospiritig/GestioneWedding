using System.ComponentModel.DataAnnotations;

namespace GestWeddApi.Application.DTOs.TipologiaPersonale;

public sealed class TipologiaPersonaleCreateDto
{
    [Required]
    [MaxLength(100)]
    public string TpersDescrizione { get; set; } = string.Empty;
}
