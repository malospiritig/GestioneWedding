using System.ComponentModel.DataAnnotations;

namespace GestWeddApi.Application.DTOs.TipologiaStato;

public sealed class TipologiaStatoUpdateDto
{
    [Required]
    [MaxLength(100)]
    public string StatDescrizione { get; set; } = string.Empty;
}
