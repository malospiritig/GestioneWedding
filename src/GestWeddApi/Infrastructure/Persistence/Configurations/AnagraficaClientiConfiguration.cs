using GestWeddApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GestWeddApi.Infrastructure.Persistence.Configurations;

public sealed class AnagraficaClientiConfiguration : IEntityTypeConfiguration<AnagraficaClienti>
{
    public void Configure(EntityTypeBuilder<AnagraficaClienti> builder)
    {
        builder.ToTable("AnagraficaClienti", "dbo");
        builder.HasKey(e => e.CliCodice).HasName("PK_AnagraficaClienti");

        builder.Property(e => e.CliCodice).HasColumnName("Cli_Codice").ValueGeneratedOnAdd();
        builder.Property(e => e.CliTipo).HasColumnName("Cli_Tipo");
        builder.Property(e => e.CliNomeCompleto).HasColumnName("Cli_NomeCompleto").HasColumnType("nvarchar(200)").IsRequired();
        builder.Property(e => e.CliCf).HasColumnName("Cli_CF").HasColumnType("char(16)").IsUnicode(false).IsFixedLength();
        builder.Property(e => e.CliPiva).HasColumnName("Cli_Piva").HasColumnType("varchar(11)").IsUnicode(false);
        builder.Property(e => e.CliIndirizzo).HasColumnName("Cli_Indirizzo").HasColumnType("nvarchar(250)");
        builder.Property(e => e.CliProvincia).HasColumnName("Cli_Provincia").HasColumnType("char(2)").IsUnicode(false).IsFixedLength();
        builder.Property(e => e.CliCap).HasColumnName("Cli_Cap").HasColumnType("varchar(10)").IsUnicode(false);
        builder.Property(e => e.CliDtNasc).HasColumnName("Cli_DtNasc").HasColumnType("date");
        builder.Property(e => e.CliLuogoNasc).HasColumnName("Cli_LuogoNasc").HasColumnType("nvarchar(100)");
        builder.Property(e => e.CliContatto).HasColumnName("Cli_Contato").HasColumnType("nvarchar(50)");
        builder.Property(e => e.CliEmail).HasColumnName("Cli_Email").HasColumnType("nvarchar(320)");

        builder.HasIndex(e => e.CliTipo, "IX_AnagraficaClienti_Cli_Tipo");
        builder.HasIndex(e => e.CliCf, "UX_AnagraficaClienti_Cli_CF").IsUnique().HasFilter("[Cli_CF] IS NOT NULL");
        builder.HasIndex(e => e.CliEmail, "UX_AnagraficaClienti_Cli_Email").IsUnique().HasFilter("[Cli_Email] IS NOT NULL");
        builder.HasIndex(e => e.CliPiva, "UX_AnagraficaClienti_Cli_Piva").IsUnique().HasFilter("[Cli_Piva] IS NOT NULL");

        builder.HasOne(e => e.TipologiaCliente)
            .WithMany(e => e.AnagraficaClienti)
            .HasForeignKey(e => e.CliTipo)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("FK_AnagraficaClienti_TipologiaCliente");
    }
}
