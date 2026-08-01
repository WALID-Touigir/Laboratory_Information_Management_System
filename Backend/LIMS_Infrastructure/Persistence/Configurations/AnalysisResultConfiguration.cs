using LIMS_Domain.Entities;
using LIMS_Domain.Entities.Operational;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LIMS_Infrastructure.Persistence.Configurations;

public class AnalysisResultConfiguration
    : IEntityTypeConfiguration<AnalysisResult>
{
    public void Configure(
        EntityTypeBuilder<AnalysisResult> builder)
    {
        builder.ToTable("AnalysisResults");


        builder.HasKey(x => x.Id);



        // Measurement value

        builder.Property(x => x.MeasuredValue)
            .HasPrecision(18, 4);



        builder.Property(x => x.Observation)
            .HasMaxLength(1000);



        // SampleRequest (1) ---- (*) AnalysisResults

        builder.HasOne(x => x.SampleRequest)
            .WithMany(x => x.AnalysisResults)
            .HasForeignKey(x => x.SampleRequestId)
            .OnDelete(DeleteBehavior.Cascade);



        // AnalysisParameter (1) ---- (*) AnalysisResults

        builder.HasOne(x => x.AnalysisParameter)
            .WithMany(x => x.AnalysisResults)
            .HasForeignKey(x => x.AnalysisParameterId)
            .OnDelete(DeleteBehavior.Restrict);



        // Prevent duplicate result for same parameter in same request

        builder.HasIndex(x => new
        {
            x.SampleRequestId,
            x.AnalysisParameterId
        })
        .IsUnique();
    }
}