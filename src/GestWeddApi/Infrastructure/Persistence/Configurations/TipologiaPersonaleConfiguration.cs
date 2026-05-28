using GestWeddApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestWeddApi.Infrastructure.Persistence.Configurations;

public sealed class TipologiaPersonaleConfiguration : IEntityTypeConfiguration<TipologiaPersonale>
{
    public void Configure(EntityTypeBuilder<TipologiaPersonale> builder)
    {
        builder.ToTable("TipologiaPersonale", "dbo");
        builder.HasKey(e => e.TpersCodice).HasName("PK_TipologiaPersonale");

        builder.Property(e => e.TpersCodice).HasColumnName("Tpers_Codice").ValueGeneratedOnAdd();
        builder.Property(e => e.TpersDescrizione).HasColumnName("Tpers_Descrizione").HasColumnType("nvarchar(100)").IsRequired();
    }
}
