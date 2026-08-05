using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace LIMS_Infrastructure.Persistence;

public class ApplicationDbContextFactory : IDesignTimeDbContextFactory<ApplicationDbContext>
{
    //public ApplicationDbContext CreateDbContext(string[] args)
    //{
    //    var basePath = Path.GetFullPath(
    //Path.Combine(AppContext.BaseDirectory, "../../../../LIMS_API/LIMS_API"));

    //    var configuration = new ConfigurationBuilder()
    //        .SetBasePath(basePath)
    //        .AddJsonFile("appsettings.json", optional: false)
    //        .Build();

    //    var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();

    //    optionsBuilder.UseSqlServer(
    //        configuration.GetConnectionString("DefaultConnection"));

    //    return new ApplicationDbContext(optionsBuilder.Options);
    //}
    public ApplicationDbContext CreateDbContext(string[] args)
    {
        var basePath = Path.GetFullPath(
            Path.Combine(AppContext.BaseDirectory, "../../../"));

        //throw new Exception(basePath);

        var configuration = new ConfigurationBuilder()
            .SetBasePath(basePath)
            .AddJsonFile("appsettings.json", optional: false)
            .Build();

        var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();

        optionsBuilder.UseSqlServer(
            configuration.GetConnectionString("DefaultConnection"));

        return new ApplicationDbContext(optionsBuilder.Options);
    }

}