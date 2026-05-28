using GestWeddApi.Application.Abstractions.Queries;
using GestWeddApi.Application.DTOs.Queries;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace GestWeddApi.Presentation.Controllers;

[ApiController]
[Route("api/queries")]
public sealed class QueriesController : ControllerBase
{
    private readonly IGestWeddQueryService _queryService;

    public QueriesController(IGestWeddQueryService queryService)
    {
        _queryService = queryService;
    }

    [HttpGet("richieste-matrimonio")]
    [SwaggerOperation(Summary = "Query LINQ richieste matrimonio", Description = "Join LINQ tra richieste, clienti, tipo richiesta, canale e stato.")]
    [ProducesResponseType(typeof(IEnumerable<RichiestaMatrimonioDettaglioDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<RichiestaMatrimonioDettaglioDto>>> GetRichiesteMatrimonio(
        [FromQuery] int? clienteId,
        [FromQuery] int? statoId,
        [FromQuery] DateOnly? dataEventoDa,
        [FromQuery] DateOnly? dataEventoA,
        CancellationToken cancellationToken)
    {
        var result = await _queryService.GetRichiesteMatrimonioAsync(clienteId, statoId, dataEventoDa, dataEventoA, cancellationToken);
        return Ok(result);
    }

    [HttpGet("funnel/{funnCodice:int}/dettagli")]
    [SwaggerOperation(Summary = "Query LINQ dettagli funnel", Description = "Join LINQ tra Funnel e DettaglioFunnel.")]
    [ProducesResponseType(typeof(IEnumerable<FunnelDettaglioDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<FunnelDettaglioDto>>> GetFunnelDettagli(int funnCodice, CancellationToken cancellationToken)
    {
        var result = await _queryService.GetFunnelDettagliAsync(funnCodice, cancellationToken);
        return Ok(result);
    }
}
