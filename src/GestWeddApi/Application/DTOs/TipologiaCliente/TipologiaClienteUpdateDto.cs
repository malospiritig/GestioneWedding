using System.ComponentModel.DataAnnotations;

namespace GestWeddApi.Application.DTOs.TipologiaCliente;

public sealed class TipologiaClienteUpdateDto
{
    [Required]
    [MaxLength(100)]
    public string TcliDescrizione { get; set; } = string.Empty;
}
