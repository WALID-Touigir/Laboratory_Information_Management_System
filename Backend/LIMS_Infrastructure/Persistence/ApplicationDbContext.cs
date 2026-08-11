
using LIMS_Domain.Entities;
using LIMS_Domain.Entities.Operational;
using LIMS_Domain.Entities.Reporting;
using LIMS_Domain.Entities.Security;
using Microsoft.EntityFrameworkCore;

namespace LIMS_Infrastructure.Persistence;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }


    // Tables

    public DbSet<User> Users { get; set; }

    public DbSet<RefreshToken> RefreshTokens { get; set; }

    public DbSet<Product> Products { get; set; }

    public DbSet<ProductPhase> ProductPhases { get; set; }

    public DbSet<AnalysisType> AnalysisTypes { get; set; }

    public DbSet<AnalysisParameter> AnalysisParameters { get; set; }

    public DbSet<MeasurementUnit> MeasurementUnits { get; set; }

    public DbSet<Laboratory> Laboratories { get; set; }


    public DbSet<CollectionPoint> CollectionPoints { get; set; }

    public DbSet<SampleRequest> SampleRequests { get; set; }

    public DbSet<AnalysisResult> AnalysisResults { get; set; }

    public DbSet<PhaseAnalysisType> PhaseAnalysisTypes { get; set; }

    public DbSet<DocumentVerification> DocumentVerifications { get; set; }


    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);


        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(ApplicationDbContext).Assembly);


        modelBuilder.Entity<User>()
            .Property(x => x.Role)
            .HasConversion<string>();


        modelBuilder.Entity<SampleRequest>()
            .Property(x => x.Priority)
            .HasConversion<string>();


        modelBuilder.Entity<SampleRequest>()
            .Property(x => x.Status)
            .HasConversion<string>();



        modelBuilder.Entity<DocumentVerification>()
                    .HasIndex(x => x.SampleRequestId)
                    .IsUnique();

        modelBuilder.Entity<DocumentVerification>()
                    .HasIndex(x => x.VerificationToken)
                    .IsUnique();
    }

}