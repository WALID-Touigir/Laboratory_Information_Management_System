using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LIMS_Infrastructure.Persistence.Configurations;

public class MeasurementUnitConfiguration : IEntityTypeConfiguration<MeasurementUnit>
{
    public void Configure(EntityTypeBuilder<MeasurementUnit> builder)
    {
        builder.ToTable("MeasurementUnits");


        builder.HasKey(x => x.Id);


        builder.Property(x => x.Name)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(x => x.Description)
        .HasMaxLength(500);

        builder.Property(x => x.Symbol)
            .IsRequired()
            .HasMaxLength(20);


        // Optional business rule:
        // avoid duplicate units

        builder.HasIndex(x => x.Symbol)
            .IsUnique();
    }
}