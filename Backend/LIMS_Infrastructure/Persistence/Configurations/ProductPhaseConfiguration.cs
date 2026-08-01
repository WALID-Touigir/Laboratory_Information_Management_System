using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LIMS_Infrastructure.Persistence.Configurations;

public class ProductPhaseConfiguration
    : IEntityTypeConfiguration<ProductPhase>
{
    public void Configure(EntityTypeBuilder<ProductPhase> builder)
    {
        builder.ToTable("ProductPhases");


        builder.HasKey(x => x.Id);


        builder.Property(x => x.Name)
            .IsRequired()
            .HasMaxLength(150);


        builder.Property(x => x.Description)
            .HasMaxLength(500);


        // Relationship:
        // Product (1) ------ (0.*) ProductPhase

        builder.HasOne(x => x.Product)
            .WithMany(x => x.ProductPhases)
            .HasForeignKey(x => x.ProductId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}