using GestWeddApi.Application.Abstractions.Queries;
using GestWeddApi.Application.DTOs.Queries;
using GestWeddApi.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace GestWeddApi.Infrastructure.Queries;

public sealed class GestWeddQueryService : IGestWeddQueryService
{
    private readonly GestWeddDbContext _dbContext;

    public GestWeddQueryService(GestWeddDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<RichiestaMatrimonioDettaglioDto>> GetRichiesteMatrimonioAsync(
        int? clienteId,
        int? statoId,
        DateOnly? dataEventoDa,
        DateOnly? dataEventoA,
        CancellationToken cancellationToken = default)
    {
        var query =
            from richiesta in _dbContext.RichiesteMatrimonio.AsNoTracking()
            join cliente in _dbContext.AnagraficaClienti.AsNoTracking()
                on richiesta.RiMaCliente equals cliente.CliCodice
            join tipo in _dbContext.TipologiaRichiesta.AsNoTracking()
                on richiesta.RiMaTipo equals tipo.TricCodice
            join canale in _dbContext.TipologiaCanale.AsNoTracking()
                on richiesta.RiMaCana equals canale.CanaCodice
            join stato in _dbContext.TipologiaStato.AsNoTracking()
                on richiesta.RiMaStatus equals stato.StatCodice
            select new { richiesta, cliente, tipo, canale, stato };

        if (clienteId.HasValue)
        {
            query = query.Where(x => x.richiesta.RiMaCliente == clienteId.Value);
        }

        if (statoId.HasValue)
        {
            query = query.Where(x => x.richiesta.RiMaStatus == statoId.Value);
        }

        if (dataEventoDa.HasValue)
        {
            query = query.Where(x => x.richiesta.RiMaDtEv >= dataEventoDa.Value);
        }

        if (dataEventoA.HasValue)
        {
            query = query.Where(x => x.richiesta.RiMaDtEv <= dataEventoA.Value);
        }

        return await query
            .OrderBy(x => x.richiesta.RiMaDtEv)
            .ThenBy(x => x.cliente.CliNomeCompleto)
            .Select(x => new RichiestaMatrimonioDettaglioDto
            {
                RiMaCodice = x.richiesta.RiMaCodice,
                Cliente = x.cliente.CliNomeCompleto,
                TipoRichiesta = x.tipo.TricDescrizione,
                Canale = x.canale.CanaDescrizione,
                Stato = x.stato.StatDescrizione,
                DataRichiesta = x.richiesta.RiMaDtRi,
                DataEvento = x.richiesta.RiMaDtEv,
                Luogo = x.richiesta.RiMaLuogo,
                Indirizzo = x.richiesta.RiMaIndirizzo
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<FunnelDettaglioDto>> GetFunnelDettagliAsync(
        int funnCodice,
        CancellationToken cancellationToken = default)
    {
        var query =
            from funnel in _dbContext.Funnel.AsNoTracking()
            join dettaglio in _dbContext.DettaglioFunnel.AsNoTracking()
                on funnel.FunnCodice equals dettaglio.DtFuCodice
            where funnel.FunnCodice == funnCodice
            orderby dettaglio.DtFuDetta
            select new FunnelDettaglioDto
            {
                FunnCodice = funnel.FunnCodice,
                RiMaCodice = funnel.FunnRiMaCodice,
                TipoFunnel = funnel.FunnTipoFunnel,
                Dettaglio = dettaglio.DtFuDetta,
                DataDettaglio = dettaglio.DtFuDataDett,
                Step = dettaglio.DtFuStep
            };

        return await query.ToListAsync(cancellationToken);
    }
}
