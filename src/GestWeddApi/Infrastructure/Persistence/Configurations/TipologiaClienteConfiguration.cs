using GestWeddApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestWeddApi.Infrastructure.Persistence.Configurations;

public sealed class TipologiaClienteConfiguration : IEntityTypeConfiguration<TipologiaCliente>
{
    public void Configure(EntityTypeBuilder<TipologiaCliente> builder)
    {
        builder.ToTable("TipologiaCliente", "dbo");
        builder.HasKey(e => e.TcliCodice).HasName("PK_TipologiaCliente");

        builder.Property(e => e.TcliCodice).HasColumnName("Tcli_Codice").ValueGeneratedOnAdd();
        builder.Property(e => e.TcliDescrizione).HasColumnName("Tcli_Descrizione").HasColumnType("nvarchar(100)").IsRequired();
    }
}
