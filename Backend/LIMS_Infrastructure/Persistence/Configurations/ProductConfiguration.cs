using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LIMS_Infrastructure.Persistence.Configurations;

public class ProductConfiguration
    : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.ToTable("Products");


        builder.HasKey(x => x.Id);


        builder.Property(x => x.Name)
            .IsRequired()
            .HasMaxLength(150);


        builder.Property(x => x.Code)
            .IsRequired()
            .HasMaxLength(50);


        builder.Property(x => x.Category)
            .IsRequired()
            .HasMaxLength(100);


        builder.Property(x => x.Description)
            .HasMaxLength(500);


        // Business rule:
        // Product Code must be unique

        builder.HasIndex(x => x.Code)
            .IsUnique();
    }
}