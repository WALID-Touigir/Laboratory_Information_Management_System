using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Authentication.Interfaces;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Dashboard.DTOs;
using LIMS_Application.Dashboard.Interfaces;
using LIMS_Application.Users;
using LIMS_Application.Users.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Security;

namespace LIMS_Application.Dashboard
{
    public class DashboardService : IDashboardService
    {
        readonly IDashboardRepository _repository;
        readonly ICurrentUserService _currentUserService;
        public DashboardService(IDashboardRepository dashboardRepository, ICurrentUserService currentUserService)
        {
            _repository = dashboardRepository;
            _currentUserService = currentUserService;
        }


        public async Task<Result<AdminDashboardResponse>> GetAdminDashboardAsync()
        {

            return await _repository.GetAdminDashboardAsync();
        }

        public async Task<Result<LaboratoryDashboardResponse>> GetLaboratoryDashboardAsync(LaboratoryDashboardRequest request)
        {
            var summaryTask = _repository.GetLaboratorySummaryAsync();
            var environmentTask = _repository.GetLaboratoryEnvironmentAsync();
            var queueTask = _repository.GetLaboratoryWorkQueueAsync(request);

            await Task.WhenAll(summaryTask, environmentTask, queueTask);

            var summary = await summaryTask;
            if (summary.IsFailure)
                return Result<LaboratoryDashboardResponse>.Failure(summary.Error!, summary.Reason);

            var environment = await environmentTask;
            if (environment.IsFailure)
                return Result<LaboratoryDashboardResponse>.Failure(environment.Error!, environment.Reason);

            var queue = await queueTask;
            if (queue.IsFailure)
                return Result<LaboratoryDashboardResponse>.Failure(queue.Error!, queue.Reason);

            return Result<LaboratoryDashboardResponse>.Success(
                new LaboratoryDashboardResponse
                {
                    Summary = summary.Value!,
                    Environment = environment.Value!,
                    WorkQueue = queue.Value.Items,
                    Pagination = queue.Value.Pagination
                });
        }


        public async Task<Result<RequesterDashboardResponse>> GetRequesterDashboardAsync()
        {
            var user = await _currentUserService.GetCurrentUserAsync();

            if (user == null)
                return Result<RequesterDashboardResponse>.Failure("No Data Exists, due to unauthenticated user", Result.FailedReasonEnum.Unauthorized);


            var kpisTask = _repository.GetRequesterKpisAsync(user.Id);
            var recentRequestsTask =  _repository.GetRequesterRecentRequestsAsync(user.Id);

            await Task.WhenAll(kpisTask, recentRequestsTask);

            var kpis = await kpisTask;
            if (kpis.IsFailure)
            {
                return Result<RequesterDashboardResponse>.Failure(
                    kpis.Error!,
                    kpis.Reason);
            }

            var recentRequests = await recentRequestsTask;
            if (recentRequests.IsFailure)
            {
                return Result<RequesterDashboardResponse>.Failure(
                    recentRequests.Error!,
                    recentRequests.Reason);
            }

            return Result<RequesterDashboardResponse>.Success(
                new RequesterDashboardResponse
                {
                    Kpis = kpis.Value!,
                    RecentRequests = recentRequests.Value!
                });

        }

    }
}
