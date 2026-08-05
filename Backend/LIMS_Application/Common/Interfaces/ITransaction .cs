using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Common.Interfaces
{
    public interface ITransaction : IDisposable, IAsyncDisposable
    {
        Task CommitAsync();

        Task RollbackAsync();
    }
    
}
