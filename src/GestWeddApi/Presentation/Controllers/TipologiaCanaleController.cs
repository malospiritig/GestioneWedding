using GestWeddApi.Application.Abstractions.Services;
using GestWeddApi.Application.DTOs.TipologiaCanale;
using GestWeddApi.Application.Mappings;
using GestWeddApi.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace GestWeddApi.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class TipologiaCanaleController : ControllerBase
{
    private readonly ICrudService<TipologiaCanale> _service;

    public TipologiaCanaleController(ICrudService<TipologiaCanale> service)
    {
        _service = service;
    }

    [HttpGet]
    [SwaggerOperation(Summary = "Elenco TipologiaCanale", Description = "Restituisce tutti i record della tabella TipologiaCanale.")]
    [ProducesResponseType(typeof(IEnumerable<TipologiaCanaleDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<TipologiaCanaleDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await _service.GetAllAsync(cancellationToken);
        return Ok(items.Select(x => x.ToDto()));
    }

    [HttpGet("{canaCodice:int}")]
    [SwaggerOperation(Summary = "Dettaglio TipologiaCanale", Description = "Restituisce un singolo record della tabella TipologiaCanale tramite chiave primaria.")]
    [ProducesResponseType(typeof(TipologiaCanaleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TipologiaCanaleDto>> GetById(int canaCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, canaCodice);
        return entity is null ? NotFound() : Ok(entity.ToDto());
    }

    [HttpPost]
    [SwaggerOperation(Summary = "Crea TipologiaCanale", Description = "Crea un nuovo record nella tabella TipologiaCanale.")]
    [ProducesResponseType(typeof(TipologiaCanaleDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<TipologiaCanaleDto>> Create([FromBody] TipologiaCanaleCreateDto dto, CancellationToken cancellationToken)
    {
        var entity = dto.ToEntity();
        var created = await _service.CreateAsync(entity, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { canaCodice = created.CanaCodice }, created.ToDto());
    }

    [HttpPut("{canaCodice:int}")]
    [SwaggerOperation(Summary = "Aggiorna TipologiaCanale", Description = "Aggiorna un record esistente della tabella TipologiaCanale.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update(int canaCodice, [FromBody] TipologiaCanaleUpdateDto dto, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, canaCodice);
        if (entity is null)
        {
            return NotFound();
        }

        dto.ApplyTo(entity);
        await _service.UpdateAsync(entity, cancellationToken);
        return NoContent();
    }

    [HttpDelete("{canaCodice:int}")]
    [SwaggerOperation(Summary = "Elimina TipologiaCanale", Description = "Elimina un record esistente della tabella TipologiaCanale.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int canaCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, canaCodice);
        if (entity is null)
        {
            return NotFound();
        }

        await _service.DeleteAsync(entity, cancellationToken);
        return NoContent();
    }
}
