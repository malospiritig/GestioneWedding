using GestWeddApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestWeddApi.Infrastructure.Persistence.Configurations;

public sealed class TipologiaRichiestaConfiguration : IEntityTypeConfiguration<TipologiaRichiesta>
{
    public void Configure(EntityTypeBuilder<TipologiaRichiesta> builder)
    {
        builder.ToTable("TipologiaRichiesta", "dbo");
        builder.HasKey(e => e.TricCodice).HasName("PK_TipologiaRichiesta");

        builder.Property(e => e.TricCodice).HasColumnName("Tric_Codice").ValueGeneratedOnAdd();
        builder.Property(e => e.TricDescrizione).HasColumnName("Tric_Descrizione").HasColumnType("nvarchar(100)").IsRequired();
    }
}
