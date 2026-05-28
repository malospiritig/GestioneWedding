using GestWeddApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestWeddApi.Infrastructure.Persistence.Configurations;

public sealed class TipologiaStatoConfiguration : IEntityTypeConfiguration<TipologiaStato>
{
    public void Configure(EntityTypeBuilder<TipologiaStato> builder)
    {
        builder.ToTable("TipologiaStato", "dbo");
        builder.HasKey(e => e.StatCodice).HasName("PK_TipologiaStato");

        builder.Property(e => e.StatCodice).HasColumnName("Stat_Codice").ValueGeneratedOnAdd();
        builder.Property(e => e.StatDescrizione).HasColumnName("Stat_Descrizione").HasColumnType("nvarchar(100)").IsRequired();
    }
}
