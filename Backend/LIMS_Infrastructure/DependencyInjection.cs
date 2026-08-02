using LIMS_Application.Common.Interfaces;
using LIMS_Application.Laboratories;
using LIMS_Application.Laboratory;
using LIMS_Application.Laboratory.Interfaces;
using LIMS_Application.Products;
using LIMS_Application.Products.Interfaces;
using LIMS_Application.Users;
using LIMS_Application.Users.Interfaces;
using LIMS_Infrastructure.Persistence;
using LIMS_Infrastructure.Persistence.Repositories;
using LIMS_Infrastructure.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace LIMS_Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure( this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseSqlServer(configuration.GetConnectionString("DefaultConnection")));

        services.AddScoped<IDatabaseContext, DatabaseContext>();

        services.AddScoped<IProductRepository, ProductRepository>();
        services.AddScoped<IProductService, ProductService>();
        services.AddScoped<IPasswordHasher, BCryptPasswordHasher>();
        services.AddScoped<IUserService, UserService>();

        services.AddScoped<ILaboratoryService, LaboratoryService>();
        services.AddScoped<ILaboratoryRepository, LaboratoryRepository>();


        return services;
    }
}