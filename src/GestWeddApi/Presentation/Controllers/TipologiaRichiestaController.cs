using GestWeddApi.Application.Abstractions.Services;
using GestWeddApi.Application.DTOs.TipologiaRichiesta;
using GestWeddApi.Application.Mappings;
using GestWeddApi.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace GestWeddApi.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class TipologiaRichiestaController : ControllerBase
{
    private readonly ICrudService<TipologiaRichiesta> _service;

    public TipologiaRichiestaController(ICrudService<TipologiaRichiesta> service)
    {
        _service = service;
    }

    [HttpGet]
    [SwaggerOperation(Summary = "Elenco TipologiaRichiesta", Description = "Restituisce tutti i record della tabella TipologiaRichiesta.")]
    [ProducesResponseType(typeof(IEnumerable<TipologiaRichiestaDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<TipologiaRichiestaDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await _service.GetAllAsync(cancellationToken);
        return Ok(items.Select(x => x.ToDto()));
    }

    [HttpGet("{tricCodice:int}")]
    [SwaggerOperation(Summary = "Dettaglio TipologiaRichiesta", Description = "Restituisce un singolo record della tabella TipologiaRichiesta tramite chiave primaria.")]
    [ProducesResponseType(typeof(TipologiaRichiestaDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TipologiaRichiestaDto>> GetById(int tricCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, tricCodice);
        return entity is null ? NotFound() : Ok(entity.ToDto());
    }

    [HttpPost]
    [SwaggerOperation(Summary = "Crea TipologiaRichiesta", Description = "Crea un nuovo record nella tabella TipologiaRichiesta.")]
    [ProducesResponseType(typeof(TipologiaRichiestaDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<TipologiaRichiestaDto>> Create([FromBody] TipologiaRichiestaCreateDto dto, CancellationToken cancellationToken)
    {
        var entity = dto.ToEntity();
        var created = await _service.CreateAsync(entity, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { tricCodice = created.TricCodice }, created.ToDto());
    }

    [HttpPut("{tricCodice:int}")]
    [SwaggerOperation(Summary = "Aggiorna TipologiaRichiesta", Description = "Aggiorna un record esistente della tabella TipologiaRichiesta.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update(int tricCodice, [FromBody] TipologiaRichiestaUpdateDto dto, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, tricCodice);
        if (entity is null)
        {
            return NotFound();
        }

        dto.ApplyTo(entity);
        await _service.UpdateAsync(entity, cancellationToken);
        return NoContent();
    }

    [HttpDelete("{tricCodice:int}")]
    [SwaggerOperation(Summary = "Elimina TipologiaRichiesta", Description = "Elimina un record esistente della tabella TipologiaRichiesta.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int tricCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, tricCodice);
        if (entity is null)
        {
            return NotFound();
        }

        await _service.DeleteAsync(entity, cancellationToken);
        return NoContent();
    }
}
