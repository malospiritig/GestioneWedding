using GestWeddApi.Application.Abstractions.Services;
using GestWeddApi.Application.DTOs.TipologiaCliente;
using GestWeddApi.Application.Mappings;
using GestWeddApi.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace GestWeddApi.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class TipologiaClienteController : ControllerBase
{
    private readonly ICrudService<TipologiaCliente> _service;

    public TipologiaClienteController(ICrudService<TipologiaCliente> service)
    {
        _service = service;
    }

    [HttpGet]
    [SwaggerOperation(Summary = "Elenco TipologiaCliente", Description = "Restituisce tutti i record della tabella TipologiaCliente.")]
    [ProducesResponseType(typeof(IEnumerable<TipologiaClienteDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<TipologiaClienteDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await _service.GetAllAsync(cancellationToken);
        return Ok(items.Select(x => x.ToDto()));
    }

    [HttpGet("{tcliCodice:int}")]
    [SwaggerOperation(Summary = "Dettaglio TipologiaCliente", Description = "Restituisce un singolo record della tabella TipologiaCliente tramite chiave primaria.")]
    [ProducesResponseType(typeof(TipologiaClienteDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TipologiaClienteDto>> GetById(int tcliCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, tcliCodice);
        return entity is null ? NotFound() : Ok(entity.ToDto());
    }

    [HttpPost]
    [SwaggerOperation(Summary = "Crea TipologiaCliente", Description = "Crea un nuovo record nella tabella TipologiaCliente.")]
    [ProducesResponseType(typeof(TipologiaClienteDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<TipologiaClienteDto>> Create([FromBody] TipologiaClienteCreateDto dto, CancellationToken cancellationToken)
    {
        var entity = dto.ToEntity();
        var created = await _service.CreateAsync(entity, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { tcliCodice = created.TcliCodice }, created.ToDto());
    }

    [HttpPut("{tcliCodice:int}")]
    [SwaggerOperation(Summary = "Aggiorna TipologiaCliente", Description = "Aggiorna un record esistente della tabella TipologiaCliente.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update(int tcliCodice, [FromBody] TipologiaClienteUpdateDto dto, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, tcliCodice);
        if (entity is null)
        {
            return NotFound();
        }

        dto.ApplyTo(entity);
        await _service.UpdateAsync(entity, cancellationToken);
        return NoContent();
    }

    [HttpDelete("{tcliCodice:int}")]
    [SwaggerOperation(Summary = "Elimina TipologiaCliente", Description = "Elimina un record esistente della tabella TipologiaCliente.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int tcliCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, tcliCodice);
        if (entity is null)
        {
            return NotFound();
        }

        await _service.DeleteAsync(entity, cancellationToken);
        return NoContent();
    }
}
