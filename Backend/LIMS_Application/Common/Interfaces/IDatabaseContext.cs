using LIMS_Domain.Common;

namespace LIMS_Application.Common.Interfaces;

public interface IDatabaseContext
{
    Task<Result> SaveChangesAsync();
    Task<ITransaction> BeginTransactionAsync();
}