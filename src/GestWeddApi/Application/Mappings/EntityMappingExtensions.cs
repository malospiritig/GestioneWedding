using GestWeddApi.Domain.Entities;
using GestWeddApi.Application.DTOs.TipologiaCliente;
using GestWeddApi.Application.DTOs.TipologiaPersonale;
using GestWeddApi.Application.DTOs.TipologiaRichiesta;
using GestWeddApi.Application.DTOs.TipologiaCanale;
using GestWeddApi.Application.DTOs.TipologiaStato;
using GestWeddApi.Application.DTOs.AnagraficaClienti;
using GestWeddApi.Application.DTOs.AnagraficaPersonale;
using GestWeddApi.Application.DTOs.RichiesteMatrimonio;
using GestWeddApi.Application.DTOs.Funnel;
using GestWeddApi.Application.DTOs.DettaglioFunnel;

namespace GestWeddApi.Application.Mappings;

public static class EntityMappingExtensions
{

    public static TipologiaClienteDto ToDto(this TipologiaCliente entity)
        => new()
        {
            TcliCodice = entity.TcliCodice,
            TcliDescrizione = entity.TcliDescrizione,
        };

    public static TipologiaCliente ToEntity(this TipologiaClienteCreateDto dto)
        => new()
        {
            TcliDescrizione = dto.TcliDescrizione,
        };

    public static void ApplyTo(this TipologiaClienteUpdateDto dto, TipologiaCliente entity)
    {
        entity.TcliDescrizione = dto.TcliDescrizione;
    }


    public static TipologiaPersonaleDto ToDto(this TipologiaPersonale entity)
        => new()
        {
            TpersCodice = entity.TpersCodice,
            TpersDescrizione = entity.TpersDescrizione,
        };

    public static TipologiaPersonale ToEntity(this TipologiaPersonaleCreateDto dto)
        => new()
        {
            TpersDescrizione = dto.TpersDescrizione,
        };

    public static void ApplyTo(this TipologiaPersonaleUpdateDto dto, TipologiaPersonale entity)
    {
        entity.TpersDescrizione = dto.TpersDescrizione;
    }


    public static TipologiaRichiestaDto ToDto(this TipologiaRichiesta entity)
        => new()
        {
            TricCodice = entity.TricCodice,
            TricDescrizione = entity.TricDescrizione,
        };

    public static TipologiaRichiesta ToEntity(this TipologiaRichiestaCreateDto dto)
        => new()
        {
            TricDescrizione = dto.TricDescrizione,
        };

    public static void ApplyTo(this TipologiaRichiestaUpdateDto dto, TipologiaRichiesta entity)
    {
        entity.TricDescrizione = dto.TricDescrizione;
    }


    public static TipologiaCanaleDto ToDto(this TipologiaCanale entity)
        => new()
        {
            CanaCodice = entity.CanaCodice,
            CanaDescrizione = entity.CanaDescrizione,
        };

    public static TipologiaCanale ToEntity(this TipologiaCanaleCreateDto dto)
        => new()
        {
            CanaDescrizione = dto.CanaDescrizione,
        };

    public static void ApplyTo(this TipologiaCanaleUpdateDto dto, TipologiaCanale entity)
    {
        entity.CanaDescrizione = dto.CanaDescrizione;
    }


    public static TipologiaStatoDto ToDto(this TipologiaStato entity)
        => new()
        {
            StatCodice = entity.StatCodice,
            StatDescrizione = entity.StatDescrizione,
        };

    public static TipologiaStato ToEntity(this TipologiaStatoCreateDto dto)
        => new()
        {
            StatDescrizione = dto.StatDescrizione,
        };

    public static void ApplyTo(this TipologiaStatoUpdateDto dto, TipologiaStato entity)
    {
        entity.StatDescrizione = dto.StatDescrizione;
    }


    public static AnagraficaClientiDto ToDto(this AnagraficaClienti entity)
        => new()
        {
            CliCodice = entity.CliCodice,
            CliTipo = entity.CliTipo,
            CliNomeCompleto = entity.CliNomeCompleto,
            CliCf = entity.CliCf,
            CliPiva = entity.CliPiva,
            CliIndirizzo = entity.CliIndirizzo,
            CliProvincia = entity.CliProvincia,
            CliCap = entity.CliCap,
            CliDtNasc = entity.CliDtNasc,
            CliLuogoNasc = entity.CliLuogoNasc,
            CliContatto = entity.CliContatto,
            CliEmail = entity.CliEmail,
        };

    public static AnagraficaClienti ToEntity(this AnagraficaClientiCreateDto dto)
        => new()
        {
            CliTipo = dto.CliTipo,
            CliNomeCompleto = dto.CliNomeCompleto,
            CliCf = dto.CliCf,
            CliPiva = dto.CliPiva,
            CliIndirizzo = dto.CliIndirizzo,
            CliProvincia = dto.CliProvincia,
            CliCap = dto.CliCap,
            CliDtNasc = dto.CliDtNasc,
            CliLuogoNasc = dto.CliLuogoNasc,
            CliContatto = dto.CliContatto,
            CliEmail = dto.CliEmail,
        };

    public static void ApplyTo(this AnagraficaClientiUpdateDto dto, AnagraficaClienti entity)
    {
        entity.CliTipo = dto.CliTipo;
        entity.CliNomeCompleto = dto.CliNomeCompleto;
        entity.CliCf = dto.CliCf;
        entity.CliPiva = dto.CliPiva;
        entity.CliIndirizzo = dto.CliIndirizzo;
        entity.CliProvincia = dto.CliProvincia;
        entity.CliCap = dto.CliCap;
        entity.CliDtNasc = dto.CliDtNasc;
        entity.CliLuogoNasc = dto.CliLuogoNasc;
        entity.CliContatto = dto.CliContatto;
        entity.CliEmail = dto.CliEmail;
    }


    public static AnagraficaPersonaleDto ToDto(this AnagraficaPersonale entity)
        => new()
        {
            PersCodice = entity.PersCodice,
            PersTipo = entity.PersTipo,
            PersNomeCompleto = entity.PersNomeCompleto,
        };

    public static AnagraficaPersonale ToEntity(this AnagraficaPersonaleCreateDto dto)
        => new()
        {
            PersTipo = dto.PersTipo,
            PersNomeCompleto = dto.PersNomeCompleto,
        };

    public static void ApplyTo(this AnagraficaPersonaleUpdateDto dto, AnagraficaPersonale entity)
    {
        entity.PersTipo = dto.PersTipo;
        entity.PersNomeCompleto = dto.PersNomeCompleto;
    }


    public static RichiesteMatrimonioDto ToDto(this RichiesteMatrimonio entity)
        => new()
        {
            RiMaCodice = entity.RiMaCodice,
            RiMaCliente = entity.RiMaCliente,
            RiMaTipo = entity.RiMaTipo,
            RiMaCana = entity.RiMaCana,
            RiMaStatus = entity.RiMaStatus,
            RiMaDtRi = entity.RiMaDtRi,
            RiMaDtEv = entity.RiMaDtEv,
            RiMaLuogo = entity.RiMaLuogo,
            RiMaIndirizzo = entity.RiMaIndirizzo,
        };

    public static RichiesteMatrimonio ToEntity(this RichiesteMatrimonioCreateDto dto)
        => new()
        {
            RiMaCliente = dto.RiMaCliente,
            RiMaTipo = dto.RiMaTipo,
            RiMaCana = dto.RiMaCana,
            RiMaStatus = dto.RiMaStatus,
            RiMaDtRi = dto.RiMaDtRi,
            RiMaDtEv = dto.RiMaDtEv,
            RiMaLuogo = dto.RiMaLuogo,
            RiMaIndirizzo = dto.RiMaIndirizzo,
        };

    public static void ApplyTo(this RichiesteMatrimonioUpdateDto dto, RichiesteMatrimonio entity)
    {
        entity.RiMaCliente = dto.RiMaCliente;
        entity.RiMaTipo = dto.RiMaTipo;
        entity.RiMaCana = dto.RiMaCana;
        entity.RiMaStatus = dto.RiMaStatus;
        entity.RiMaDtRi = dto.RiMaDtRi;
        entity.RiMaDtEv = dto.RiMaDtEv;
        entity.RiMaLuogo = dto.RiMaLuogo;
        entity.RiMaIndirizzo = dto.RiMaIndirizzo;
    }


    public static FunnelDto ToDto(this Funnel entity)
        => new()
        {
            FunnCodice = entity.FunnCodice,
            FunnRiMaCodice = entity.FunnRiMaCodice,
            FunnTipoFunnel = entity.FunnTipoFunnel,
        };

    public static Funnel ToEntity(this FunnelCreateDto dto)
        => new()
        {
            FunnRiMaCodice = dto.FunnRiMaCodice,
            FunnTipoFunnel = dto.FunnTipoFunnel,
        };

    public static void ApplyTo(this FunnelUpdateDto dto, Funnel entity)
    {
        entity.FunnRiMaCodice = dto.FunnRiMaCodice;
        entity.FunnTipoFunnel = dto.FunnTipoFunnel;
    }


    public static DettaglioFunnelDto ToDto(this DettaglioFunnel entity)
        => new()
        {
            DtFuCodice = entity.DtFuCodice,
            DtFuDetta = entity.DtFuDetta,
            DtFuDataDett = entity.DtFuDataDett,
            DtFuStep = entity.DtFuStep,
        };

    public static DettaglioFunnel ToEntity(this DettaglioFunnelCreateDto dto)
        => new()
        {
            DtFuCodice = dto.DtFuCodice,
            DtFuDetta = dto.DtFuDetta,
            DtFuDataDett = dto.DtFuDataDett,
            DtFuStep = dto.DtFuStep,
        };

    public static void ApplyTo(this DettaglioFunnelUpdateDto dto, DettaglioFunnel entity)
    {
        entity.DtFuDataDett = dto.DtFuDataDett;
        entity.DtFuStep = dto.DtFuStep;
    }

}
