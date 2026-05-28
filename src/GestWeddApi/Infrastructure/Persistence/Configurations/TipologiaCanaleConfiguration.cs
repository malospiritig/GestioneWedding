using GestWeddApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestWeddApi.Infrastructure.Persistence.Configurations;

public sealed class TipologiaCanaleConfiguration : IEntityTypeConfiguration<TipologiaCanale>
{
    public void Configure(EntityTypeBuilder<TipologiaCanale> builder)
    {
        builder.ToTable("TipologiaCanale", "dbo");
        builder.HasKey(e => e.CanaCodice).HasName("PK_TipologiaCanale");

        builder.Property(e => e.CanaCodice).HasColumnName("Cana_Codice").ValueGeneratedOnAdd();
        builder.Property(e => e.CanaDescrizione).HasColumnName("Cana_Descrizione").HasColumnType("nvarchar(100)").IsRequired();
    }
}
