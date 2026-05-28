using GestWeddApi.Application.Abstractions.Services;
using GestWeddApi.Application.DTOs.RichiesteMatrimonio;
using GestWeddApi.Application.Mappings;
using GestWeddApi.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace GestWeddApi.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class RichiesteMatrimonioController : ControllerBase
{
    private readonly ICrudService<RichiesteMatrimonio> _service;

    public RichiesteMatrimonioController(ICrudService<RichiesteMatrimonio> service)
    {
        _service = service;
    }

    [HttpGet]
    [SwaggerOperation(Summary = "Elenco RichiesteMatrimonio", Description = "Restituisce tutti i record della tabella RichiesteMatrimonio.")]
    [ProducesResponseType(typeof(IEnumerable<RichiesteMatrimonioDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<RichiesteMatrimonioDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await _service.GetAllAsync(cancellationToken);
        return Ok(items.Select(x => x.ToDto()));
    }

    [HttpGet("{riMaCodice:int}")]
    [SwaggerOperation(Summary = "Dettaglio RichiesteMatrimonio", Description = "Restituisce un singolo record della tabella RichiesteMatrimonio tramite chiave primaria.")]
    [ProducesResponseType(typeof(RichiesteMatrimonioDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<RichiesteMatrimonioDto>> GetById(int riMaCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, riMaCodice);
        return entity is null ? NotFound() : Ok(entity.ToDto());
    }

    [HttpPost]
    [SwaggerOperation(Summary = "Crea RichiesteMatrimonio", Description = "Crea un nuovo record nella tabella RichiesteMatrimonio.")]
    [ProducesResponseType(typeof(RichiesteMatrimonioDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<RichiesteMatrimonioDto>> Create([FromBody] RichiesteMatrimonioCreateDto dto, CancellationToken cancellationToken)
    {
        var entity = dto.ToEntity();
        var created = await _service.CreateAsync(entity, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { riMaCodice = created.RiMaCodice }, created.ToDto());
    }

    [HttpPut("{riMaCodice:int}")]
    [SwaggerOperation(Summary = "Aggiorna RichiesteMatrimonio", Description = "Aggiorna un record esistente della tabella RichiesteMatrimonio.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update(int riMaCodice, [FromBody] RichiesteMatrimonioUpdateDto dto, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, riMaCodice);
        if (entity is null)
        {
            return NotFound();
        }

        dto.ApplyTo(entity);
        await _service.UpdateAsync(entity, cancellationToken);
        return NoContent();
    }

    [HttpDelete("{riMaCodice:int}")]
    [SwaggerOperation(Summary = "Elimina RichiesteMatrimonio", Description = "Elimina un record esistente della tabella RichiesteMatrimonio.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int riMaCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, riMaCodice);
        if (entity is null)
        {
            return NotFound();
        }

        await _service.DeleteAsync(entity, cancellationToken);
        return NoContent();
    }
}
