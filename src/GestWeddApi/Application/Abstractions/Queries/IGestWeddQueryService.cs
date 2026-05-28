using GestWeddApi.Application.DTOs.Queries;

namespace GestWeddApi.Application.Abstractions.Queries;

public interface IGestWeddQueryService
{
    Task<IReadOnlyList<RichiestaMatrimonioDettaglioDto>> GetRichiesteMatrimonioAsync(
        int? clienteId,
        int? statoId,
        DateOnly? dataEventoDa,
        DateOnly? dataEventoA,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<FunnelDettaglioDto>> GetFunnelDettagliAsync(
        int funnCodice,
        CancellationToken cancellationToken = default);
}
