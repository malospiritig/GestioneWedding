using GestWeddApi.Application.Abstractions.Persistence;
using GestWeddApi.Application.Abstractions.Queries;
using GestWeddApi.Infrastructure.Persistence;
using GestWeddApi.Infrastructure.Queries;
using GestWeddApi.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;

namespace GestWeddApi.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DbGestWeddConnection")
            ?? throw new InvalidOperationException("Connection string 'DbGestWeddConnection' non configurata.");

        services.AddDbContext<GestWeddDbContext>(options => options.UseSqlServer(connectionString));
        services.AddScoped(typeof(IRepository<>), typeof(EfRepository<>));
        services.AddScoped<IUnitOfWork, UnitOfWork>();
        services.AddScoped<IGestWeddQueryService, GestWeddQueryService>();

        return services;
    }
}
