using LIMS_Domain.Entities;
using LIMS_Domain.Entities.Operational;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LIMS_Infrastructure.Persistence.Configurations;

public class SampleRequestConfiguration
    : IEntityTypeConfiguration<SampleRequest>
{
    public void Configure(
        EntityTypeBuilder<SampleRequest> builder)
    {
        builder.ToTable("SampleRequests");


        builder.HasKey(x => x.Id);



        // Identity

        builder.Property(x => x.RequestNumber)
            .IsRequired()
            .HasMaxLength(50);


        builder.HasIndex(x => x.RequestNumber)
            .IsUnique();



        // Request information

        builder.Property(x => x.Priority)
            .IsRequired();


        builder.Property(x => x.Status)
            .IsRequired();



        builder.Property(x => x.Notes)
            .HasMaxLength(1000);



        // Reception

        builder.Property(x => x.ReceptionObservation)
            .HasMaxLength(1000);


        builder.Property(x => x.RejectionReason)
            .HasMaxLength(1000);



        // ==========================
        // Relationships
        // ==========================



        // Requester User

        builder.HasOne(x => x.Requester)
            .WithMany(x => x.CreatedSampleRequests)
            .HasForeignKey(x => x.RequesterId)
            .OnDelete(DeleteBehavior.Restrict);



        // Product

        builder.HasOne(x => x.Product)
            .WithMany(x => x.SampleRequests)
            .HasForeignKey(x => x.ProductId)
            .OnDelete(DeleteBehavior.Restrict);



        // Product Phase

        builder.HasOne(x => x.ProductPhase)
            .WithMany(x => x.SampleRequests)
            .HasForeignKey(x => x.ProductPhaseId)
            .OnDelete(DeleteBehavior.Restrict);



        // Analysis Type

        builder.HasOne(x => x.AnalysisType)
            .WithMany(x => x.SampleRequests)
            .HasForeignKey(x => x.AnalysisTypeId)
            .OnDelete(DeleteBehavior.Restrict);



        // Laboratory (optional)

        builder.HasOne(x => x.Laboratory)
            .WithMany(x => x.SampleRequests)
            .HasForeignKey(x => x.LaboratoryId)
            .OnDelete(DeleteBehavior.Restrict);



        // Collection Point (optional)

        builder.HasOne(x => x.CollectionPoint)
            .WithMany(x => x.SampleRequests)
            .HasForeignKey(x => x.CollectionPointId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}