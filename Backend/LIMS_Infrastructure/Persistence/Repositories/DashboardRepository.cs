using System.Data;
using LIMS_Application.Common.DTOs;
using LIMS_Application.Dashboard.DTOs;
using LIMS_Application.Dashboard.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Enums;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class DashboardRepository : IDashboardRepository
    {
        private readonly string _connectionString;

        public DashboardRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        public async Task<Result<AdminDashboardResponse>> GetAdminDashboardAsync()
        {
            const string sql = @"
                SELECT
                    COUNT(*) AS TotalRequests,

                    ISNULL(SUM(CASE WHEN Status = 'PendingReception' THEN 1 ELSE 0 END),0) AS PendingRequests,
                    ISNULL(SUM(CASE WHEN Status = 'InProgress' THEN 1 ELSE 0 END),0) AS InProgressRequests,
                    ISNULL(SUM(CASE WHEN Status = 'Completed' THEN 1 ELSE 0 END),0) AS CompletedRequests,
                    ISNULL(SUM(CASE WHEN Status = 'Rejected' THEN 1 ELSE 0 END),0) AS RejectedRequests,

                    (SELECT COUNT(*) FROM Users) AS TotalUsers,
                    (SELECT COUNT(*) FROM Laboratories) AS TotalLaboratories,
                    (SELECT COUNT(*) FROM Products) AS TotalProducts

                FROM SampleRequests;";

            using var connection = new SqlConnection(_connectionString);
            await connection.OpenAsync();

            using var command = new SqlCommand(sql, connection);

            using var reader = await command.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
            {
                return Result<AdminDashboardResponse>.Failure(
                    "Unable to load dashboard.",
                    Result.FailedReasonEnum.BusinnessLogic);
            }

            return Result<AdminDashboardResponse>.Success(
                new AdminDashboardResponse
                {
                    TotalRequests = reader.GetInt32(reader.GetOrdinal("TotalRequests")),
                    PendingRequests = reader.GetInt32(reader.GetOrdinal("PendingRequests")),
                    InProgressRequests = reader.GetInt32(reader.GetOrdinal("InProgressRequests")),
                    CompletedRequests = reader.GetInt32(reader.GetOrdinal("CompletedRequests")),
                    RejectedRequests = reader.GetInt32(reader.GetOrdinal("RejectedRequests")),
                    TotalUsers = reader.GetInt32(reader.GetOrdinal("TotalUsers")),
                    TotalLaboratories = reader.GetInt32(reader.GetOrdinal("TotalLaboratories")),
                    TotalProducts = reader.GetInt32(reader.GetOrdinal("TotalProducts"))
                });
        }

        public async Task<Result<LaboratorySummaryDto>> GetLaboratorySummaryAsync()
        {
            const string sql = @"
                SELECT
                    ISNULL(SUM(CASE WHEN Status = 'PendingReception' THEN 1 ELSE 0 END),0) AS PendingReception,

                    ISNULL(SUM(CASE WHEN Status = 'InProgress' THEN 1 ELSE 0 END),0) AS InProgress,

                    ISNULL(
                        SUM(
                            CASE
                                WHEN Status = 'Completed'
                                AND CAST(UpdatedAt AS DATE) = CAST(GETDATE() AS DATE)
                                THEN 1
                                ELSE 0
                            END
                        ),0
                    ) AS CompletedToday,

                    ISNULL(SUM(CASE WHEN Priority = 'High' THEN 1 ELSE 0 END),0) AS HighPriority

                FROM SampleRequests;";

            using var connection = new SqlConnection(_connectionString);

            await connection.OpenAsync();

            using var command = new SqlCommand(sql, connection);

            using var reader = await command.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
            {
                return Result<LaboratorySummaryDto>.Failure(
                    "Unable to load laboratory summary.",
                    Result.FailedReasonEnum.BusinnessLogic);
            }

            return Result<LaboratorySummaryDto>.Success(
                new LaboratorySummaryDto
                {
                    PendingReception = reader.GetInt32(reader.GetOrdinal("PendingReception")),
                    InProgress = reader.GetInt32(reader.GetOrdinal("InProgress")),
                    CompletedToday = reader.GetInt32(reader.GetOrdinal("CompletedToday")),
                    HighPriority = reader.GetInt32(reader.GetOrdinal("HighPriority"))
                });
        }

        public async Task<Result<LaboratoryEnvironmentDto>> GetLaboratoryEnvironmentAsync()
        {
            await Task.CompletedTask;

            return Result<LaboratoryEnvironmentDto>.Success(
                new LaboratoryEnvironmentDto
                {
                    Temperature = 22.8m,
                    TemperatureMin = 18m,
                    TemperatureMax = 25m,

                    Humidity = 54m,
                    HumidityMin = 40m,
                    HumidityMax = 60m
                });
        }

        public async Task<Result<(List<LaboratoryWorkQueueItemDto> Items, PaginationDto Pagination)>> GetLaboratoryWorkQueueAsync(LaboratoryDashboardRequest request)
        {
            var items = new List<LaboratoryWorkQueueItemDto>();

            using var connection = new SqlConnection(_connectionString);

            await connection.OpenAsync();

            const string countSql = @"
                SELECT COUNT(*)
                FROM SampleRequests SR
                INNER JOIN Products P
                    ON SR.ProductId = P.Id
                INNER JOIN ProductPhases PP
                    ON SR.ProductPhaseId = PP.Id
                INNER JOIN AnalysisTypes AT
                    ON SR.AnalysisTypeId = AT.Id
                WHERE
                    (@Search IS NULL
                        OR SR.RequestNumber LIKE '%' + @Search + '%'
                        OR P.Name LIKE '%' + @Search + '%'
                        OR AT.Name LIKE '%' + @Search + '%')
                AND
                    (@ProductId IS NULL
                        OR SR.ProductId = @ProductId);";

            using var countCommand = new SqlCommand(countSql, connection);

            countCommand.Parameters.AddWithValue(
                "@Search",
                (object?)request.Search ?? DBNull.Value);

            countCommand.Parameters.AddWithValue(
                "@ProductId",
                (object?)request.ProductId ?? DBNull.Value);

            var totalRecords =
                Convert.ToInt32(await countCommand.ExecuteScalarAsync());

            const string sql = @"
                SELECT
                    SR.RequestNumber,
                    P.Name AS ProductName,
                    PP.Name AS ProductPhase,
                    AT.Name AS AnalysisType,
                    SR.Priority,
                    SR.Status
                FROM SampleRequests SR
                INNER JOIN Products P
                    ON SR.ProductId = P.Id
                INNER JOIN ProductPhases PP
                    ON SR.ProductPhaseId = PP.Id
                INNER JOIN AnalysisTypes AT
                    ON SR.AnalysisTypeId = AT.Id
                WHERE
                    (@Search IS NULL
                        OR SR.RequestNumber LIKE '%' + @Search + '%'
                        OR P.Name LIKE '%' + @Search + '%'
                        OR AT.Name LIKE '%' + @Search + '%')
                AND
                    (@ProductId IS NULL
                        OR SR.ProductId = @ProductId)
                ORDER BY SR.RequestDate DESC
                OFFSET @Offset ROWS
                FETCH NEXT @PageSize ROWS ONLY;";

            using var command = new SqlCommand(sql, connection);

            command.Parameters.AddWithValue(
                "@Search",
                (object?)request.Search ?? DBNull.Value);

            command.Parameters.AddWithValue(
                "@ProductId",
                (object?)request.ProductId ?? DBNull.Value);

            command.Parameters.AddWithValue(
                "@Offset",
                (request.Page - 1) * request.PageSize);

            command.Parameters.AddWithValue(
                "@PageSize",
                request.PageSize);

            using var reader = await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                Enum.TryParse(
                    reader.GetString(reader.GetOrdinal("Priority")),
                    out Enums.enRequestPriority priority);

                Enum.TryParse(
                    reader.GetString(reader.GetOrdinal("Status")),
                    out Enums.enRequestStatus status);

                items.Add(new LaboratoryWorkQueueItemDto
                {
                    RequestId = reader.GetString(reader.GetOrdinal("RequestNumber")),
                    ProductName = reader.GetString(reader.GetOrdinal("ProductName")),
                    ProductPhase = reader.GetString(reader.GetOrdinal("ProductPhase")),
                    AnalysisType = reader.GetString(reader.GetOrdinal("AnalysisType")),
                    Priority = priority,
                    Status = status
                });
            }

            return Result<(List<LaboratoryWorkQueueItemDto>, PaginationDto)>.Success(
                (
                    items,
                    new PaginationDto
                    {
                        Page = request.Page,
                        PageSize = request.PageSize,
                        TotalRecords = totalRecords,
                        TotalPages = (int)Math.Ceiling(totalRecords / (double)request.PageSize)
                    }
                ));
        }

        public async Task<Result<RequesterDashboardKpisDto>> GetRequesterKpisAsync(int userId)
        {
            const string sql = @"
        SELECT
            ISNULL(SUM(CASE WHEN Status = 'PendingReception' THEN 1 ELSE 0 END),0) AS PendingReception,
            ISNULL(SUM(CASE WHEN Status = 'Received' THEN 1 ELSE 0 END),0) AS Received,
            ISNULL(SUM(CASE WHEN Status = 'InProgress' THEN 1 ELSE 0 END),0) AS InProgress,
            ISNULL(SUM(CASE WHEN Status = 'Completed' THEN 1 ELSE 0 END),0) AS Completed,
            ISNULL(SUM(CASE WHEN Status = 'Rejected' THEN 1 ELSE 0 END),0) AS Rejected
        FROM SampleRequests
        WHERE RequesterId = @UserId;";

            using var connection = new SqlConnection(_connectionString);

            await connection.OpenAsync();

            using var command = new SqlCommand(sql, connection);

            command.Parameters.AddWithValue("@UserId", userId);

            using var reader = await command.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
            {
                return Result<RequesterDashboardKpisDto>.Failure(
                    "Unable to load requester dashboard.",
                    Result.FailedReasonEnum.BusinnessLogic);
            }

            return Result<RequesterDashboardKpisDto>.Success(
                new RequesterDashboardKpisDto
                {
                    PendingReception = reader.GetInt32(reader.GetOrdinal("PendingReception")),
                    Received = reader.GetInt32(reader.GetOrdinal("Received")),
                    InProgress = reader.GetInt32(reader.GetOrdinal("InProgress")),
                    Completed = reader.GetInt32(reader.GetOrdinal("Completed")),
                    Rejected = reader.GetInt32(reader.GetOrdinal("Rejected"))
                });
        }


        public async Task<Result<List<RequesterRecentRequestDto>>> GetRequesterRecentRequestsAsync(int userId)
        {
            const string sql = @"
                SELECT TOP (5)

                    SR.RequestNumber,

                    P.Name AS ProductName,

                    PP.Name AS ProductPhase,

                    AT.Name AS AnalysisType,

                    SR.Priority,

                    SR.Status,

                    SR.RequestDate

                FROM SampleRequests SR

                INNER JOIN Products P
                    ON SR.ProductId = P.Id

                INNER JOIN ProductPhases PP
                    ON SR.ProductPhaseId = PP.Id

                INNER JOIN AnalysisTypes AT
                    ON SR.AnalysisTypeId = AT.Id

                WHERE SR.RequesterId = @UserId

                ORDER BY SR.RequestDate DESC;";

            using var connection = new SqlConnection(_connectionString);

            await connection.OpenAsync();

            using var command = new SqlCommand(sql, connection);

            command.Parameters.AddWithValue("@UserId", userId);

            using var reader = await command.ExecuteReaderAsync();

            var requests = new List<RequesterRecentRequestDto>();

            while (await reader.ReadAsync())
            {
                requests.Add(new RequesterRecentRequestDto
                {
                    Id = reader.GetString(reader.GetOrdinal("RequestNumber")),

                    ProductName = reader.GetString(reader.GetOrdinal("ProductName")),

                    ProductPhase = reader.GetString(reader.GetOrdinal("ProductPhase")),

                    AnalysisType = reader.GetString(reader.GetOrdinal("AnalysisType")),

                    Priority = reader.GetString(reader.GetOrdinal("Priority")),

                    Status = reader.GetString(reader.GetOrdinal("Status")),

                    RequestDate = reader.GetDateTime(reader.GetOrdinal("RequestDate"))
                });
            }

            return Result<List<RequesterRecentRequestDto>>.Success(requests);
        }


    }
}