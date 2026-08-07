using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Dashboard.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.Dashboard.Interfaces
{
    public interface IDashboardService
    {
        Task<Result<AdminDashboardResponse>> GetAdminDashboardAsync();

        Task<Result<LaboratoryDashboardResponse>> GetLaboratoryDashboardAsync(LaboratoryDashboardRequest request);

        Task<Result<RequesterDashboardResponse>> GetRequesterDashboardAsync();
    }
}
