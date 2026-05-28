using GestWeddApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestWeddApi.Infrastructure.Persistence.Configurations;

public sealed class RichiesteMatrimonioConfiguration : IEntityTypeConfiguration<RichiesteMatrimonio>
{
    public void Configure(EntityTypeBuilder<RichiesteMatrimonio> builder)
    {
        builder.ToTable("RichiesteMatrimonio", "dbo", table =>
        {
            table.HasCheckConstraint("CK_RichiesteMatrimonio_DateEvento", "[RiMA_DtEv] >= [RiMA_DtRi]");
        });
        builder.HasKey(e => e.RiMaCodice).HasName("PK_RichiesteMatrimonio");

        builder.Property(e => e.RiMaCodice).HasColumnName("RiMa_Codice").ValueGeneratedOnAdd();
        builder.Property(e => e.RiMaCliente).HasColumnName("RiMa_Cliente");
        builder.Property(e => e.RiMaTipo).HasColumnName("RiMA_Tipo");
        builder.Property(e => e.RiMaCana).HasColumnName("RiMA_Cana");
        builder.Property(e => e.RiMaStatus).HasColumnName("Rima_Status");
        builder.Property(e => e.RiMaDtRi).HasColumnName("RiMA_DtRi").HasColumnType("date");
        builder.Property(e => e.RiMaDtEv).HasColumnName("RiMA_DtEv").HasColumnType("date");
        builder.Property(e => e.RiMaLuogo).HasColumnName("RiMa_Luogo").HasColumnType("nvarchar(150)");
        builder.Property(e => e.RiMaIndirizzo).HasColumnName("RiMa_Indirizzo").HasColumnType("nvarchar(250)");

        builder.HasIndex(e => e.RiMaCana, "IX_RichiesteMatrimonio_RiMA_Cana");
        builder.HasIndex(e => e.RiMaCliente, "IX_RichiesteMatrimonio_RiMa_Cliente");
        builder.HasIndex(e => e.RiMaStatus, "IX_RichiesteMatrimonio_Rima_Status");
        builder.HasIndex(e => e.RiMaTipo, "IX_RichiesteMatrimonio_RiMA_Tipo");

        builder.HasOne(e => e.Cliente)
            .WithMany(e => e.RichiesteMatrimonio)
            .HasForeignKey(e => e.RiMaCliente)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("FK_RichiesteMatrimonio_AnagraficaClienti");

        builder.HasOne(e => e.TipologiaRichiesta)
            .WithMany(e => e.RichiesteMatrimonio)
            .HasForeignKey(e => e.RiMaTipo)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("FK_RichiesteMatrimonio_TipologiaRichiesta");

        builder.HasOne(e => e.TipologiaCanale)
            .WithMany(e => e.RichiesteMatrimonio)
            .HasForeignKey(e => e.RiMaCana)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("FK_RichiesteMatrimonio_TipologiaCanale");

        builder.HasOne(e => e.TipologiaStato)
            .WithMany(e => e.RichiesteMatrimonio)
            .HasForeignKey(e => e.RiMaStatus)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("FK_RichiesteMatrimonio_TipologiaStato");
    }
}
