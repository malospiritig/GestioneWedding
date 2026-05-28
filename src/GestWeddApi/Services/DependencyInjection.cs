using GestWeddApi.Application.Abstractions.Services;

namespace GestWeddApi.Services;

public static class DependencyInjection
{
    public static IServiceCollection AddGestWeddServices(this IServiceCollection services)
    {
        services.AddScoped(typeof(ICrudService<>), typeof(CrudService<>));
        return services;
    }
}
