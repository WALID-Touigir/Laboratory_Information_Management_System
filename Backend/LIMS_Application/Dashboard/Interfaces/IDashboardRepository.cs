using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Common.DTOs;
using LIMS_Application.Dashboard.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.Dashboard.Interfaces
{
    public interface IDashboardRepository
    {
        Task<Result<AdminDashboardResponse>> GetAdminDashboardAsync();
        Task<Result<LaboratorySummaryDto>> GetLaboratorySummaryAsync();

        Task<Result<LaboratoryEnvironmentDto>> GetLaboratoryEnvironmentAsync();

        Task<Result<(List<LaboratoryWorkQueueItemDto> Items, PaginationDto Pagination)>> GetLaboratoryWorkQueueAsync(LaboratoryDashboardRequest request);
        Task<Result<RequesterDashboardKpisDto>> GetRequesterKpisAsync(int userId);

        Task<Result<List<RequesterRecentRequestDto>>> GetRequesterRecentRequestsAsync(int userId);

    }
}
