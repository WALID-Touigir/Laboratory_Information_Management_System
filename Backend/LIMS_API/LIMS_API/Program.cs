using System.Text;
using System.Text.Json.Serialization;
using LIMS_API.Controllers.Authentication.DTO;
using LIMS_API.Controllers.Authentication.Infrastructure;
using LIMS_Infrastructure;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using QuestPDF.Infrastructure;
using Microsoft.OpenApi;









var builder = WebApplication.CreateBuilder(args);

QuestPDF.Settings.License = LicenseType.Evaluation;

//
// JWT Settings
//
builder.Services.Configure<JwtSettings>(
    builder.Configuration.GetSection("Jwt"));

//
// JWT Generator
//
builder.Services.AddSingleton<JwtTokenGenerator>();

builder.Services.AddHttpContextAccessor();

// Authentication
//
var jwt = builder.Configuration.GetSection("Jwt");




builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters =
            new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,

                ValidIssuer = jwt["Issuer"],
                ValidAudience = jwt["Audience"],

                IssuerSigningKey = new SymmetricSecurityKey(
                    Encoding.UTF8.GetBytes(jwt["Key"]!))
            };
    });

//
// Infrastructure
//
builder.Services.AddInfrastructure(builder.Configuration);

//
// Controllers
//
builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new JsonStringEnumConverter());
    });

builder.Services.AddEndpointsApiExplorer();

//SWAGGER 

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter your JWT token."
    });
});


//
// CORS
//
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowLimsApp", policy =>
    {
        policy
            .AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

var app = builder.Build();

//
// Swagger
//
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors("AllowLimsApp");

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.Run();