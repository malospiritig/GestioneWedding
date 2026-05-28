using GestWeddApi.Application.Abstractions.Services;
using GestWeddApi.Application.DTOs.TipologiaPersonale;
using GestWeddApi.Application.Mappings;
using GestWeddApi.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace GestWeddApi.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class TipologiaPersonaleController : ControllerBase
{
    private readonly ICrudService<TipologiaPersonale> _service;

    public TipologiaPersonaleController(ICrudService<TipologiaPersonale> service)
    {
        _service = service;
    }

    [HttpGet]
    [SwaggerOperation(Summary = "Elenco TipologiaPersonale", Description = "Restituisce tutti i record della tabella TipologiaPersonale.")]
    [ProducesResponseType(typeof(IEnumerable<TipologiaPersonaleDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<TipologiaPersonaleDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await _service.GetAllAsync(cancellationToken);
        return Ok(items.Select(x => x.ToDto()));
    }

    [HttpGet("{tpersCodice:int}")]
    [SwaggerOperation(Summary = "Dettaglio TipologiaPersonale", Description = "Restituisce un singolo record della tabella TipologiaPersonale tramite chiave primaria.")]
    [ProducesResponseType(typeof(TipologiaPersonaleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TipologiaPersonaleDto>> GetById(int tpersCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, tpersCodice);
        return entity is null ? NotFound() : Ok(entity.ToDto());
    }

    [HttpPost]
    [SwaggerOperation(Summary = "Crea TipologiaPersonale", Description = "Crea un nuovo record nella tabella TipologiaPersonale.")]
    [ProducesResponseType(typeof(TipologiaPersonaleDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<TipologiaPersonaleDto>> Create([FromBody] TipologiaPersonaleCreateDto dto, CancellationToken cancellationToken)
    {
        var entity = dto.ToEntity();
        var created = await _service.CreateAsync(entity, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { tpersCodice = created.TpersCodice }, created.ToDto());
    }

    [HttpPut("{tpersCodice:int}")]
    [SwaggerOperation(Summary = "Aggiorna TipologiaPersonale", Description = "Aggiorna un record esistente della tabella TipologiaPersonale.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update(int tpersCodice, [FromBody] TipologiaPersonaleUpdateDto dto, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, tpersCodice);
        if (entity is null)
        {
            return NotFound();
        }

        dto.ApplyTo(entity);
        await _service.UpdateAsync(entity, cancellationToken);
        return NoContent();
    }

    [HttpDelete("{tpersCodice:int}")]
    [SwaggerOperation(Summary = "Elimina TipologiaPersonale", Description = "Elimina un record esistente della tabella TipologiaPersonale.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int tpersCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, tpersCodice);
        if (entity is null)
        {
            return NotFound();
        }

        await _service.DeleteAsync(entity, cancellationToken);
        return NoContent();
    }
}
