namespace GestWeddApi.Domain.Entities;

public sealed class TipologiaCliente
{
    public int TcliCodice { get; set; }
    public string TcliDescrizione { get; set; } = string.Empty;

    public ICollection<AnagraficaClienti> AnagraficaClienti { get; set; } = new List<AnagraficaClienti>();
}
