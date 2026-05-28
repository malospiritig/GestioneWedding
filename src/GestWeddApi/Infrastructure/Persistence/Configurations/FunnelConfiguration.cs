using GestWeddApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestWeddApi.Infrastructure.Persistence.Configurations;

public sealed class FunnelConfiguration : IEntityTypeConfiguration<Funnel>
{
    public void Configure(EntityTypeBuilder<Funnel> builder)
    {
        builder.ToTable("Funnel", "dbo");
        builder.HasKey(e => e.FunnCodice).HasName("PK_Funnel");

        builder.Property(e => e.FunnCodice).HasColumnName("Funn_Codice").ValueGeneratedOnAdd();
        builder.Property(e => e.FunnRiMaCodice).HasColumnName("Funn_RiMa_Codice");
        builder.Property(e => e.FunnTipoFunnel).HasColumnName("Funn_Tipo_Funnel");

        builder.HasIndex(e => e.FunnRiMaCodice, "IX_Funnel_Funn_RiMa_Codice");

        builder.HasOne(e => e.RichiestaMatrimonio)
            .WithMany(e => e.Funnel)
            .HasForeignKey(e => e.FunnRiMaCodice)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("FK_Funnel_RichiesteMatrimonio");
    }
}
