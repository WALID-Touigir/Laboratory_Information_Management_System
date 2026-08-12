using LIMS_API.Controllers.Authentication.Infrastructure;
using LIMS_Application.Analysis__Parameter;
using LIMS_Application.Analysis__Parameter.Interfaces;
using LIMS_Application.Analysis__Type;
using LIMS_Application.Analysis__Type.Interfaces;
using LIMS_Application.AnalysisTypes.Interfaces;
using LIMS_Application.Authentication;
using LIMS_Application.Authentication.Interfaces;
using LIMS_Application.Collection__Point.Interfaces;
using LIMS_Application.CollectionPoints;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Completed__Analysis;
using LIMS_Application.Completed__Analysis.Interfaces;
using LIMS_Application.Dashboard;
using LIMS_Application.Dashboard.Interfaces;
using LIMS_Application.Laboratories;
using LIMS_Application.Laboratory.Interfaces;
using LIMS_Application.Measurement__Unit;
using LIMS_Application.Measurement__Unit.Interfaces;
using LIMS_Application.Phase__AnalysisType.Interfaces;
using LIMS_Application.Product__Phase;
using LIMS_Application.Product__Phase.Interfaces;
using LIMS_Application.Products;
using LIMS_Application.Products.Interfaces;
using LIMS_Application.ReceiveSamples;
using LIMS_Application.ReceiveSamples.Interfaces;
using LIMS_Application.Reports;
using LIMS_Application.Reports.Interfaces;
using LIMS_Application.Sample__Request;
using LIMS_Application.Sample__Request.Interfaces;
using LIMS_Application.Sample__Requests.Interfaces;
using LIMS_Application.Submitting_Results;
using LIMS_Application.Submitting_Results.Interfaces;
using LIMS_Application.Users;
using LIMS_Application.Users.Interfaces;
using LIMS_Infrastructure.Persistence;
using LIMS_Infrastructure.Persistence.Repositories;
using LIMS_Infrastructure.Security;
using LIMS_Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;


public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure( this IServiceCollection services, IConfiguration configuration)
    {

        var connectionString = configuration.GetConnectionString("DefaultConnection");

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException("DefaultConnection was not found.");
        }

        services.AddDbContext<ApplicationDbContext>(options =>options.UseSqlServer(connectionString));



        services.AddScoped<IDatabaseContext, DatabaseContext>();
        services.AddScoped<IPasswordHasher, BCryptPasswordHasher>();

        services.AddScoped<IProductRepository, ProductRepository>();
        services.AddScoped<IProductService, ProductService>();

        services.AddScoped<ILaboratoryService, LaboratoryService>();
        services.AddScoped<ILaboratoryRepository, LaboratoryRepository>();
        services.AddScoped<IUserService, UserService>();
        services.AddScoped<IUserRepository, UserRepository>();


        services.AddScoped<IAuthenticationRepository, AuthenticationRepository>();
        services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();
        services.AddScoped<IAuthenticationService, AuthenticationService>();

        services.AddScoped<ICollectionPointService, CollectionPointService>();
        services.AddScoped<ICollectionPointRepository, CollectionPointRepository>();

        services.AddScoped<IMeasurementUnitService, MeasurementUnitService>();
        services.AddScoped<IMeasurementUnitRepository, MeasurementUnitRepository>();

        services.AddScoped<IAnalysisTypeService, AnalysisTypeService>();
        services.AddScoped<IAnalysisTypeRepository, AnalysisTypeRepository>();

        services.AddScoped<IProductPhaseService, ProductPhaseService>();
        services.AddScoped<IProductPhaseRepository, ProductPhaseRepository>();

        services.AddScoped<IAnalysisParameterService, AnalysisParameterService>();
        services.AddScoped<IAnalysisParameterRepository, AnalysisParameterRepository>();

        services.AddScoped<IPhaseAnalysisTypeRepository, PhaseAnalysisTypeRepository>();

        
        services.AddScoped<ICurrentUserService, CurrentUserService>();





        services.AddScoped<IDashboardService, DashboardService>();
        services.AddScoped<IDashboardRepository, DashboardRepository>();


        services.AddScoped<ISampleRequestService, SampleRequestService>();
        services.AddScoped<ISampleRequestRepository, SampleRequestRepository>();



        services.AddScoped<ILaboratoryReportService, ReportService>();
        services.AddScoped<IRequesterReportService, ReportService>();
        services.AddScoped<IReportPdfGenerator, ReportPdfGenerator>();
        services.AddScoped<IDocumentVerificationRepository, DocumentVerificationRepository>();
        services.AddScoped<IRequesterReportRepository, RequesterReportRepository>();
        services.AddScoped<ILaboratoryReportRepository, LaboratoryReportRepository>();



        services.AddScoped<IReceiveSampleService, ReceiveSampleService>();


        services.AddScoped<ISubmittingResultsService, SubmittingResultsService>();
        services.AddScoped<ISubmittingResultsRepository, SubmittingResultsRepository>();


        services.AddScoped<ICompletedAnalysisService, CompletedAnalysisService>();
        services.AddScoped<ICompletedAnalysisRepository, CompletedAnalysisRepository>();



        return services;
    }
}