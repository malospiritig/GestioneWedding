using GestWeddApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestWeddApi.Infrastructure.Persistence.Configurations;

public sealed class DettaglioFunnelConfiguration : IEntityTypeConfiguration<DettaglioFunnel>
{
    public void Configure(EntityTypeBuilder<DettaglioFunnel> builder)
    {
        builder.ToTable("DettaglioFunnel", "dbo");
        builder.HasKey(e => new { e.DtFuCodice, e.DtFuDetta }).HasName("PK_DettaglioFunnel");

        builder.Property(e => e.DtFuCodice).HasColumnName("DtFu_Codice").ValueGeneratedNever();
        builder.Property(e => e.DtFuDetta).HasColumnName("DtFu_Detta").ValueGeneratedNever();
        builder.Property(e => e.DtFuDataDett).HasColumnName("DtFu_DataDett").HasColumnType("date");
        builder.Property(e => e.DtFuStep).HasColumnName("DtFu_Step");

        builder.HasOne(e => e.Funnel)
            .WithMany(e => e.DettagliFunnel)
            .HasForeignKey(e => e.DtFuCodice)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("FK_DettaglioFunnel_Funnel");
    }
}
