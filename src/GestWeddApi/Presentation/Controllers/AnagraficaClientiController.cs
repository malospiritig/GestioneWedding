using GestWeddApi.Application.Abstractions.Services;
using GestWeddApi.Application.DTOs.AnagraficaClienti;
using GestWeddApi.Application.Mappings;
using GestWeddApi.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;

namespace GestWeddApi.Presentation.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AnagraficaClientiController : ControllerBase
{
    private readonly ICrudService<AnagraficaClienti> _service;

    public AnagraficaClientiController(ICrudService<AnagraficaClienti> service)
    {
        _service = service;
    }

    [HttpGet]
    [SwaggerOperation(Summary = "Elenco AnagraficaClienti", Description = "Restituisce tutti i record della tabella AnagraficaClienti.")]
    [ProducesResponseType(typeof(IEnumerable<AnagraficaClientiDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<AnagraficaClientiDto>>> GetAll(CancellationToken cancellationToken)
    {
        var items = await _service.GetAllAsync(cancellationToken);
        return Ok(items.Select(x => x.ToDto()));
    }

    [HttpGet("{cliCodice:int}")]
    [SwaggerOperation(Summary = "Dettaglio AnagraficaClienti", Description = "Restituisce un singolo record della tabella AnagraficaClienti tramite chiave primaria.")]
    [ProducesResponseType(typeof(AnagraficaClientiDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<AnagraficaClientiDto>> GetById(int cliCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, cliCodice);
        return entity is null ? NotFound() : Ok(entity.ToDto());
    }

    [HttpPost]
    [SwaggerOperation(Summary = "Crea AnagraficaClienti", Description = "Crea un nuovo record nella tabella AnagraficaClienti.")]
    [ProducesResponseType(typeof(AnagraficaClientiDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AnagraficaClientiDto>> Create([FromBody] AnagraficaClientiCreateDto dto, CancellationToken cancellationToken)
    {
        var entity = dto.ToEntity();
        var created = await _service.CreateAsync(entity, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { cliCodice = created.CliCodice }, created.ToDto());
    }

    [HttpPut("{cliCodice:int}")]
    [SwaggerOperation(Summary = "Aggiorna AnagraficaClienti", Description = "Aggiorna un record esistente della tabella AnagraficaClienti.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update(int cliCodice, [FromBody] AnagraficaClientiUpdateDto dto, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, cliCodice);
        if (entity is null)
        {
            return NotFound();
        }

        dto.ApplyTo(entity);
        await _service.UpdateAsync(entity, cancellationToken);
        return NoContent();
    }

    [HttpDelete("{cliCodice:int}")]
    [SwaggerOperation(Summary = "Elimina AnagraficaClienti", Description = "Elimina un record esistente della tabella AnagraficaClienti.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int cliCodice, CancellationToken cancellationToken)
    {
        var entity = await _service.GetByIdAsync(cancellationToken, cliCodice);
        if (entity is null)
        {
            return NotFound();
        }

        await _service.DeleteAsync(entity, cancellationToken);
        return NoContent();
    }
}
