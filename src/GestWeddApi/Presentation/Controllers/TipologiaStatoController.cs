using GestWeddApi.Application.Abstractions.Services;
using GestWeddApi.Application.DTOs.TipologiaStato;
using GestWeddApi.Application.Mappings;
using GestWeddApi.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace GestWeddApi.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class TipologiaStatoController : ControllerBase
{
    private readonly ICrudService<TipologiaStato> _service;

    public TipologiaStatoController(ICrudService<TipologiaStato> service)
    {
        _service = service;
    }

    [HttpGet]
    [SwaggerOperation(Summary = "Elenco TipologiaStato", Description = "Restituisce tutti i record della tabella TipologiaStato.")]
    [ProducesResponseType(typeof(IEnumerable<TipologiaStatoDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<TipologiaStatoDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await _service.GetAllAsync(cancellationToken);
        return Ok(items.Select(x => x.ToDto()));
    }

    [HttpGet("{statCodice:int}")]
    [SwaggerOperation(Summary = "Dettaglio TipologiaStato", Description = "Restituisce un singolo record della tabella TipologiaStato tramite chiave primaria.")]
    [ProducesResponseType(typeof(TipologiaStatoDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TipologiaStatoDto>> GetById(int statCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, statCodice);
        return entity is null ? NotFound() : Ok(entity.ToDto());
    }

    [HttpPost]
    [SwaggerOperation(Summary = "Crea TipologiaStato", Description = "Crea un nuovo record nella tabella TipologiaStato.")]
    [ProducesResponseType(typeof(TipologiaStatoDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<TipologiaStatoDto>> Create([FromBody] TipologiaStatoCreateDto dto, CancellationToken cancellationToken)
    {
        var entity = dto.ToEntity();
        var created = await _service.CreateAsync(entity, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { statCodice = created.StatCodice }, created.ToDto());
    }

    [HttpPut("{statCodice:int}")]
    [SwaggerOperation(Summary = "Aggiorna TipologiaStato", Description = "Aggiorna un record esistente della tabella TipologiaStato.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update(int statCodice, [FromBody] TipologiaStatoUpdateDto dto, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, statCodice);
        if (entity is null)
        {
            return NotFound();
        }

        dto.ApplyTo(entity);
        await _service.UpdateAsync(entity, cancellationToken);
        return NoContent();
    }

    [HttpDelete("{statCodice:int}")]
    [SwaggerOperation(Summary = "Elimina TipologiaStato", Description = "Elimina un record esistente della tabella TipologiaStato.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int statCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, statCodice);
        if (entity is null)
        {
            return NotFound();
        }

        await _service.DeleteAsync(entity, cancellationToken);
        return NoContent();
    }
}
