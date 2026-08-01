using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LIMS_Infrastructure.Persistence.Configurations;

public class LaboratoryConfiguration
    : IEntityTypeConfiguration<Laboratory>
{
    public void Configure(
        EntityTypeBuilder<Laboratory> builder)
    {
        builder.ToTable("Laboratories");


        builder.HasKey(x => x.Id);


        builder.Property(x => x.Name)
            .IsRequired()
            .HasMaxLength(150);


        builder.Property(x => x.Description)
            .HasMaxLength(500);
    }
}