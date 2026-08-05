using LIMS_Application.Common.Interfaces;
using LIMS_Domain.Common;

namespace LIMS_Infrastructure.Persistence;

public class DatabaseContext : IDatabaseContext
{
    private readonly ApplicationDbContext _context;

    public DatabaseContext(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<ITransaction> BeginTransactionAsync()
    {
        var transaction =
            await _context.Database.BeginTransactionAsync();

        return new EfTransaction(transaction);
    }
    public async Task<Result> SaveChangesAsync()
    {
        var rows = await _context.SaveChangesAsync();

        if (rows > 0)
            return Result.Success();

        return Result.Failure("No changes were saved.",Result.FailedReasonEnum.DbRestriction);
    }
}