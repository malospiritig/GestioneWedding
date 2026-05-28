using GestWeddApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace GestWeddApi.Infrastructure.Persistence;

public sealed class GestWeddDbContext : DbContext
{
    public GestWeddDbContext(DbContextOptions<GestWeddDbContext> options) : base(options)
    {
    }

    public DbSet<TipologiaCliente> TipologiaCliente => Set<TipologiaCliente>();
    public DbSet<TipologiaPersonale> TipologiaPersonale => Set<TipologiaPersonale>();
    public DbSet<TipologiaRichiesta> TipologiaRichiesta => Set<TipologiaRichiesta>();
    public DbSet<TipologiaCanale> TipologiaCanale => Set<TipologiaCanale>();
    public DbSet<TipologiaStato> TipologiaStato => Set<TipologiaStato>();
    public DbSet<AnagraficaClienti> AnagraficaClienti => Set<AnagraficaClienti>();
    public DbSet<AnagraficaPersonale> AnagraficaPersonale => Set<AnagraficaPersonale>();
    public DbSet<RichiesteMatrimonio> RichiesteMatrimonio => Set<RichiesteMatrimonio>();
    public DbSet<Funnel> Funnel => Set<Funnel>();
    public DbSet<DettaglioFunnel> DettaglioFunnel => Set<DettaglioFunnel>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(GestWeddDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
