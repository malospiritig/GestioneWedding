using System.ComponentModel.DataAnnotations;

namespace GestWeddApi.Application.DTOs.TipologiaPersonale;

public sealed class TipologiaPersonaleUpdateDto
{
    [Required]
    [MaxLength(100)]
    public string TpersDescrizione { get; set; } = string.Empty;
}
