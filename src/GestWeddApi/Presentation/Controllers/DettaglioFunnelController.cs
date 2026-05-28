using GestWeddApi.Application.Abstractions.Services;
using GestWeddApi.Application.DTOs.DettaglioFunnel;
using GestWeddApi.Application.Mappings;
using GestWeddApi.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace GestWeddApi.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class DettaglioFunnelController : ControllerBase
{
    private readonly ICrudService<DettaglioFunnel> _service;

    public DettaglioFunnelController(ICrudService<DettaglioFunnel> service)
    {
        _service = service;
    }

    [HttpGet]
    [SwaggerOperation(Summary = "Elenco DettaglioFunnel", Description = "Restituisce tutti i record della tabella DettaglioFunnel.")]
    [ProducesResponseType(typeof(IEnumerable<DettaglioFunnelDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<DettaglioFunnelDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await _service.GetAllAsync(cancellationToken);
        return Ok(items.Select(x => x.ToDto()));
    }

    [HttpGet("{dtFuCodice:int}/{dtFuDetta:int}")]
    [SwaggerOperation(Summary = "Dettaglio DettaglioFunnel", Description = "Restituisce un singolo record della tabella DettaglioFunnel tramite chiave primaria.")]
    [ProducesResponseType(typeof(DettaglioFunnelDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DettaglioFunnelDto>> GetById(int dtFuCodice, int dtFuDetta, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, dtFuCodice, dtFuDetta);
        return entity is null ? NotFound() : Ok(entity.ToDto());
    }

    [HttpPost]
    [SwaggerOperation(Summary = "Crea DettaglioFunnel", Description = "Crea un nuovo record nella tabella DettaglioFunnel.")]
    [ProducesResponseType(typeof(DettaglioFunnelDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<DettaglioFunnelDto>> Create([FromBody] DettaglioFunnelCreateDto dto, CancellationToken cancellationToken)
    {
        var entity = dto.ToEntity();
        var created = await _service.CreateAsync(entity, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { dtFuCodice = created.DtFuCodice, dtFuDetta = created.DtFuDetta }, created.ToDto());
    }

    [HttpPut("{dtFuCodice:int}/{dtFuDetta:int}")]
    [SwaggerOperation(Summary = "Aggiorna DettaglioFunnel", Description = "Aggiorna un record esistente della tabella DettaglioFunnel.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update(int dtFuCodice, int dtFuDetta, [FromBody] DettaglioFunnelUpdateDto dto, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, dtFuCodice, dtFuDetta);
        if (entity is null)
        {
            return NotFound();
        }

        dto.ApplyTo(entity);
        await _service.UpdateAsync(entity, cancellationToken);
        return NoContent();
    }

    [HttpDelete("{dtFuCodice:int}/{dtFuDetta:int}")]
    [SwaggerOperation(Summary = "Elimina DettaglioFunnel", Description = "Elimina un record esistente della tabella DettaglioFunnel.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int dtFuCodice, int dtFuDetta, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, dtFuCodice, dtFuDetta);
        if (entity is null)
        {
            return NotFound();
        }

        await _service.DeleteAsync(entity, cancellationToken);
        return NoContent();
    }
}
