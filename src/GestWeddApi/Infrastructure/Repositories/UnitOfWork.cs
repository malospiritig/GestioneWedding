using GestWeddApi.Application.Abstractions.Persistence;
using GestWeddApi.Infrastructure.Persistence;

namespace GestWeddApi.Infrastructure.Repositories;

public sealed class UnitOfWork : IUnitOfWork
{
    private readonly GestWeddDbContext _dbContext;

    public UnitOfWork(GestWeddDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        => _dbContext.SaveChangesAsync(cancellationToken);
}
