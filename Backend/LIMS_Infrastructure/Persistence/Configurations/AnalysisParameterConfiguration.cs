using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LIMS_Infrastructure.Persistence.Configurations;

public class AnalysisParameterConfiguration
    : IEntityTypeConfiguration<AnalysisParameter>
{
    public void Configure(
        EntityTypeBuilder<AnalysisParameter> builder)
    {
        builder.ToTable("AnalysisParameters");


        builder.HasKey(x => x.Id);


        builder.Property(x => x.Name)
            .IsRequired()
            .HasMaxLength(150);


        builder.Property(x => x.MinimumValue)
            .HasPrecision(18, 4);


        builder.Property(x => x.MaximumValue)
            .HasPrecision(18, 4);


        // AnalysisType (1) ---- (*) AnalysisParameters

        builder.HasOne(x => x.AnalysisType)
            .WithMany(x => x.AnalysisParameters)
            .HasForeignKey(x => x.AnalysisTypeId)
            .OnDelete(DeleteBehavior.Cascade);



        // MeasurementUnit (1) ---- (*) AnalysisParameters

        builder.HasOne(x => x.MeasurementUnit)
            .WithMany(x => x.AnalysisParameters)
            .HasForeignKey(x => x.MeasurementUnitId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}