using LIMS_Domain.Entities;
using LIMS_Domain.Entities.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LIMS_Infrastructure.Persistence.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("Users");


        builder.HasKey(x => x.Id);


        builder.Property(x => x.PublicId)
            .IsRequired()
            .HasMaxLength(50);


        builder.Property(x => x.FullName)
            .IsRequired()
            .HasMaxLength(150);


        builder.Property(x => x.Email)
            .IsRequired()
            .HasMaxLength(150);


        builder.Property(x => x.PasswordHash)
            .IsRequired()
            .HasMaxLength(255);


        builder.Property(x => x.Title)
            .IsRequired()
            .HasMaxLength(100);


        builder.Property(x => x.Department)
            .HasMaxLength(100);


        builder.HasOne(x => x.Laboratory)
            .WithMany(x => x.Users)
            .HasForeignKey(x => x.LaboratoryId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}