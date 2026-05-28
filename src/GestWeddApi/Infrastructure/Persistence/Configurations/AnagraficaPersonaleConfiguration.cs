using GestWeddApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestWeddApi.Infrastructure.Persistence.Configurations;

public sealed class AnagraficaPersonaleConfiguration : IEntityTypeConfiguration<AnagraficaPersonale>
{
    public void Configure(EntityTypeBuilder<AnagraficaPersonale> builder)
    {
        builder.ToTable("AnagraficaPersonale", "dbo");
        builder.HasKey(e => e.PersCodice).HasName("PK_AnagraficaPersonale");

        builder.Property(e => e.PersCodice).HasColumnName("Pers_Codice").ValueGeneratedOnAdd();
        builder.Property(e => e.PersTipo).HasColumnName("Pers_Tipo");
        builder.Property(e => e.PersNomeCompleto).HasColumnName("Pers_NomeCompleto").HasColumnType("nvarchar(200)").IsRequired();

        builder.HasIndex(e => e.PersTipo, "IX_AnagraficaPersonale_Pers_Tipo");

        builder.HasOne(e => e.TipologiaPersonale)
            .WithMany(e => e.AnagraficaPersonale)
            .HasForeignKey(e => e.PersTipo)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("FK_AnagraficaPersonale_TipologiaPersonale");
    }
}
