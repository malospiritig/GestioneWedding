using GestWeddApi.Application.Abstractions.Services;
using GestWeddApi.Application.DTOs.AnagraficaPersonale;
using GestWeddApi.Application.Mappings;
using GestWeddApi.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace GestWeddApi.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AnagraficaPersonaleController : ControllerBase
{
    private readonly ICrudService<AnagraficaPersonale> _service;

    public AnagraficaPersonaleController(ICrudService<AnagraficaPersonale> service)
    {
        _service = service;
    }

    [HttpGet]
    [SwaggerOperation(Summary = "Elenco AnagraficaPersonale", Description = "Restituisce tutti i record della tabella AnagraficaPersonale.")]
    [ProducesResponseType(typeof(IEnumerable<AnagraficaPersonaleDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<AnagraficaPersonaleDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await _service.GetAllAsync(cancellationToken);
        return Ok(items.Select(x => x.ToDto()));
    }

    [HttpGet("{persCodice:int}")]
    [SwaggerOperation(Summary = "Dettaglio AnagraficaPersonale", Description = "Restituisce un singolo record della tabella AnagraficaPersonale tramite chiave primaria.")]
    [ProducesResponseType(typeof(AnagraficaPersonaleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<AnagraficaPersonaleDto>> GetById(int persCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, persCodice);
        return entity is null ? NotFound() : Ok(entity.ToDto());
    }

    [HttpPost]
    [SwaggerOperation(Summary = "Crea AnagraficaPersonale", Description = "Crea un nuovo record nella tabella AnagraficaPersonale.")]
    [ProducesResponseType(typeof(AnagraficaPersonaleDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AnagraficaPersonaleDto>> Create([FromBody] AnagraficaPersonaleCreateDto dto, CancellationToken cancellationToken)
    {
        var entity = dto.ToEntity();
        var created = await _service.CreateAsync(entity, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { persCodice = created.PersCodice }, created.ToDto());
    }

    [HttpPut("{persCodice:int}")]
    [SwaggerOperation(Summary = "Aggiorna AnagraficaPersonale", Description = "Aggiorna un record esistente della tabella AnagraficaPersonale.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update(int persCodice, [FromBody] AnagraficaPersonaleUpdateDto dto, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, persCodice);
        if (entity is null)
        {
            return NotFound();
        }

        dto.ApplyTo(entity);
        await _service.UpdateAsync(entity, cancellationToken);
        return NoContent();
    }

    [HttpDelete("{persCodice:int}")]
    [SwaggerOperation(Summary = "Elimina AnagraficaPersonale", Description = "Elimina un record esistente della tabella AnagraficaPersonale.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int persCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, persCodice);
        if (entity is null)
        {
            return NotFound();
        }

        await _service.DeleteAsync(entity, cancellationToken);
        return NoContent();
    }
}
