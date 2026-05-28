using GestWeddApi.Application.Abstractions.Persistence;
using GestWeddApi.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace GestWeddApi.Infrastructure.Repositories;

public sealed class EfRepository<TEntity> : IRepository<TEntity> where TEntity : class
{
    private readonly DbSet<TEntity> _dbSet;

    public EfRepository(GestWeddDbContext dbContext)
    {
        _dbSet = dbContext.Set<TEntity>();
    }

    public IQueryable<TEntity> Query()
        => _dbSet.AsQueryable();

    public async Task<IReadOnlyList<TEntity>> ListAsync(CancellationToken cancellationToken = default)
        => await Query()
            .AsNoTracking()
            .ToListAsync(cancellationToken);

    public async Task<TEntity?> GetByIdAsync(CancellationToken cancellationToken = default, params object[] keyValues)
        => await _dbSet.FindAsync(keyValues, cancellationToken);

    public Task AddAsync(TEntity entity, CancellationToken cancellationToken = default)
        => _dbSet.AddAsync(entity, cancellationToken).AsTask();

    public void Update(TEntity entity)
        => _dbSet.Update(entity);

    public void Delete(TEntity entity)
        => _dbSet.Remove(entity);
}
