using GestWeddApi.Application.Abstractions.Services;
using GestWeddApi.Application.DTOs.Funnel;
using GestWeddApi.Application.Mappings;
using GestWeddApi.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace GestWeddApi.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class FunnelController : ControllerBase
{
    private readonly ICrudService<Funnel> _service;

    public FunnelController(ICrudService<Funnel> service)
    {
        _service = service;
    }

    [HttpGet]
    [SwaggerOperation(Summary = "Elenco Funnel", Description = "Restituisce tutti i record della tabella Funnel.")]
    [ProducesResponseType(typeof(IEnumerable<FunnelDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<FunnelDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await _service.GetAllAsync(cancellationToken);
        return Ok(items.Select(x => x.ToDto()));
    }

    [HttpGet("{funnCodice:int}")]
    [SwaggerOperation(Summary = "Dettaglio Funnel", Description = "Restituisce un singolo record della tabella Funnel tramite chiave primaria.")]
    [ProducesResponseType(typeof(FunnelDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<FunnelDto>> GetById(int funnCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, funnCodice);
        return entity is null ? NotFound() : Ok(entity.ToDto());
    }

    [HttpPost]
    [SwaggerOperation(Summary = "Crea Funnel", Description = "Crea un nuovo record nella tabella Funnel.")]
    [ProducesResponseType(typeof(FunnelDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<FunnelDto>> Create([FromBody] FunnelCreateDto dto, CancellationToken cancellationToken)
    {
        var entity = dto.ToEntity();
        var created = await _service.CreateAsync(entity, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { funnCodice = created.FunnCodice }, created.ToDto());
    }

    [HttpPut("{funnCodice:int}")]
    [SwaggerOperation(Summary = "Aggiorna Funnel", Description = "Aggiorna un record esistente della tabella Funnel.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update(int funnCodice, [FromBody] FunnelUpdateDto dto, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, funnCodice);
        if (entity is null)
        {
            return NotFound();
        }

        dto.ApplyTo(entity);
        await _service.UpdateAsync(entity, cancellationToken);
        return NoContent();
    }

    [HttpDelete("{funnCodice:int}")]
    [SwaggerOperation(Summary = "Elimina Funnel", Description = "Elimina un record esistente della tabella Funnel.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int funnCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, funnCodice);
        if (entity is null)
        {
            return NotFound();
        }

        await _service.DeleteAsync(entity, cancellationToken);
        return NoContent();
    }
}
