using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LIMS_Infrastructure.Persistence.Configurations;

public class PhaseAnalysisTypeConfiguration : IEntityTypeConfiguration<PhaseAnalysisType>
{
    public void Configure(EntityTypeBuilder<PhaseAnalysisType> builder)
    {
        builder.ToTable("PhaseAnalysisTypes");


        builder.HasKey(x => x.Id);



        // ProductPhase (1) ---- (*) PhaseAnalysisType

        builder.HasOne(x => x.ProductPhase)
            .WithMany(x => x.PhaseAnalysisTypes)
            .HasForeignKey(x => x.ProductPhaseId)
            .OnDelete(DeleteBehavior.Cascade);



        // AnalysisType (1) ---- (*) PhaseAnalysisType

        builder.HasOne(x => x.AnalysisType)
            .WithMany(x => x.PhaseAnalysisTypes)
            .HasForeignKey(x => x.AnalysisTypeId)
            .OnDelete(DeleteBehavior.Restrict);



        // Prevent duplicate assignments:
        // Same phase cannot have the same analysis twice

        builder.HasIndex(x => new
        {
            x.ProductPhaseId,
            x.AnalysisTypeId
        })
        .IsUnique();
    }
}