using System.Data;
using System.Data.Common;
using LIMS_Application.Common.DTOs;
using LIMS_Application.Reports.DTOs.requester;
using LIMS_Application.Reports.Interfaces;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class RequesterReportRepository : IRequesterReportRepository
    {
        private readonly ApplicationDbContext _context;

        public RequesterReportRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ReportDetailsDto?> GetReportByRequestNumberAsync(string requestNumber)
        {


            const string sql = """
                SELECT
                    sr.Id,
                    sr.RequestNumber,
                    sr.RequestDate,
                    sr.CompletionDate,
                    sr.Priority,
                    sr.Status,

                    p.Name AS ProductName,
                    pp.Name AS ProductPhaseName,
                    at.Name AS AnalysisTypeName,

                    l.Name AS LaboratoryName,
                    u.FullName AS RequesterName,

                    ap.Name AS ParameterName,
                    ap.MinimumValue,
                    ap.MaximumValue,

                    ar.MeasuredValue,
                    ar.IsValid

                FROM SampleRequests sr

                INNER JOIN Products p
                    ON p.Id = sr.ProductId

                INNER JOIN ProductPhases pp
                    ON pp.Id = sr.ProductPhaseId

                INNER JOIN AnalysisTypes at
                    ON at.Id = sr.AnalysisTypeId

                LEFT JOIN Laboratories l
                    ON l.Id = sr.LaboratoryId

                INNER JOIN Users u
                    ON u.Id = sr.RequesterId

                LEFT JOIN AnalysisResults ar
                    ON ar.SampleRequestId = sr.Id

                LEFT JOIN AnalysisParameters ap
                    ON ap.Id = ar.AnalysisParameterId

                WHERE sr.RequestNumber = @RequestNumber

                ORDER BY ap.DisplayOrder;
                """;

            var connectionString = _context.Database.GetConnectionString();

            if (string.IsNullOrWhiteSpace(connectionString))
            {
                throw new InvalidOperationException(
                    "Database connection string is not configured.");
            }

            await using var connection = new SqlConnection(connectionString);

            await connection.OpenAsync();

            await using var command = connection.CreateCommand();

            command.CommandText = sql;
            command.CommandType = CommandType.Text;


            var sqlParameter = command.CreateParameter();
            sqlParameter.ParameterName = "@RequestNumber";
            sqlParameter.Value = requestNumber;

            command.Parameters.Add(sqlParameter);

            await using var reader = await command.ExecuteReaderAsync();

            // ============================================================
            // No request found
            // ============================================================

            if (!await reader.ReadAsync())
                return null;

            // ============================================================
            // Main request information
            // ============================================================

            var report = new ReportDetailsDto
            {
                Id = reader["Id"].ToString()!,

                ReportNumber =
          reader["RequestNumber"].ToString()!,

                ProductName =
          reader["ProductName"]?.ToString() ?? string.Empty,

                ProductPhaseName =
          reader["ProductPhaseName"]?.ToString() ?? string.Empty,

                AnalysisTypeName =
          reader["AnalysisTypeName"]?.ToString() ?? string.Empty,

                LaboratoryName =
          reader["LaboratoryName"]?.ToString() ?? string.Empty,

                RequesterName =
          reader["RequesterName"]?.ToString() ?? string.Empty,

                Priority = Enum.Parse<enRequestPriority>(
          reader["Priority"].ToString()!),

                Status = Enum.Parse<enRequestStatus>(
          reader["Status"].ToString()!),

                RequestDate =
          Convert.ToDateTime(reader["RequestDate"]),

                CompletionDate =
          reader["CompletionDate"] == DBNull.Value
              ? null
              : Convert.ToDateTime(reader["CompletionDate"]),

                Parameters = new List<ReportParameterDto>()
            };
            // ============================================================
            // Read all analysis parameters
            // ============================================================

            do
            {
                // There may be no AnalysisResults yet.
                if (reader["ParameterName"] == DBNull.Value)
                    continue;

                var parameter = new ReportParameterDto
                {
                    ParameterName =
                        reader["ParameterName"].ToString()!,

                    Result =
                        reader["MeasuredValue"] == DBNull.Value
                            ? string.Empty
                            : reader["MeasuredValue"].ToString()!,

                    ReferenceRange = BuildReferenceRange(
                        reader["MinimumValue"],
                        reader["MaximumValue"]),

                    Status =
                        reader["IsValid"] == DBNull.Value
                            ? string.Empty
                            : Convert.ToBoolean(reader["IsValid"])
                                ? "Valid"
                                : "Invalid"
                };

                report.Parameters.Add(parameter);

            } while (await reader.ReadAsync());


            // ============================================================
            // Build summary
            // ============================================================

            report.ResultsSummary = BuildResultsSummary(report.Parameters);

            return report;
        }

        // ================================================================
        // Reference Range
        // ================================================================

        private static string BuildReferenceRange(object minimumValue,object maximumValue)
        {
            decimal? minimum = minimumValue == DBNull.Value ? null : Convert.ToDecimal(minimumValue);

            decimal? maximum = maximumValue == DBNull.Value ? null : Convert.ToDecimal(maximumValue);

            if (minimum.HasValue && maximum.HasValue)
                return $"{minimum.Value} - {maximum.Value}";

            if (minimum.HasValue)
                return $">= {minimum.Value}";

            if (maximum.HasValue)
                return $"<= {maximum.Value}";

            return string.Empty;
        }

        // ================================================================
        // Results Summary
        // ================================================================

        private static string BuildResultsSummary(List<ReportParameterDto> parameters)
        {
            if (parameters.Count == 0)
                return "No analysis results available.";

            var validCount = parameters.Count(x =>
                x.Status == "Valid");

            var invalidCount = parameters.Count(x =>
                x.Status == "Invalid");

            return $"{validCount} valid, " +
                   $"{invalidCount} invalid " +
                   $"out of {parameters.Count} parameters.";
        }



        public async Task<RequesterReportDto> GetReportsAsync(
            string? search,
            int? productId,
            int? analysisTypeId,
            DateTime? fromDate,
            DateTime? toDate,
            int page,
            int pageSize,
            int requesterId)
        {
            const string sql = """
                SET NOCOUNT ON;

                ------------------------------------------------------------
                -- Calculate pagination offset
                ------------------------------------------------------------

                DECLARE @Offset INT = (@Page - 1) * @PageSize;


                ------------------------------------------------------------
                -- 1. SUMMARY
                ------------------------------------------------------------

                SELECT
                    COUNT(*) AS TotalReports,

                    SUM(
                        CASE
                            WHEN sr.Status = @CompletedStatus
                            THEN 1
                            ELSE 0
                        END
                    ) AS CompletedReports,

                    SUM(
                        CASE
                            WHEN sr.Status NOT IN
                            (
                                @CompletedStatus,
                                @RejectedStatus
                            )
                            THEN 1
                            ELSE 0
                        END
                    ) AS PendingReports,

                    SUM(
                        CASE
                            WHEN sr.Status = @RejectedStatus
                            THEN 1
                            ELSE 0
                        END
                    ) AS RejectedReports,

                    ISNULL(
                        AVG(
                            CASE
                                WHEN sr.Status = @CompletedStatus
                                     AND sr.CompletionDate IS NOT NULL
                                THEN DATEDIFF(
                                    SECOND,
                                    sr.RequestDate,
                                    sr.CompletionDate
                                ) / 3600.0
                            END
                        ),
                        0
                    ) AS AverageTurnaroundHours,

                    ISNULL(
                        MAX(
                            CASE
                                WHEN sr.CompletionDate IS NOT NULL
                                THEN sr.CompletionDate
                                ELSE sr.RequestDate
                            END
                        ),
                        GETDATE()
                    ) AS LastUpdated

                FROM SampleRequests sr

                INNER JOIN Products p
                    ON p.Id = sr.ProductId

                INNER JOIN AnalysisTypes at
                    ON at.Id = sr.AnalysisTypeId

                LEFT JOIN Laboratories l
                    ON l.Id = sr.LaboratoryId

                WHERE sr.RequesterId = @RequesterId

                    AND
                    (
                        @Search IS NULL
                        OR @Search = ''
                        OR sr.RequestNumber LIKE '%' + @Search + '%'
                        OR p.Name LIKE '%' + @Search + '%'
                        OR at.Name LIKE '%' + @Search + '%'
                        OR l.Name LIKE '%' + @Search + '%'
                    )

                    AND
                    (
                        @ProductId IS NULL
                        OR sr.ProductId = @ProductId
                    )

                    AND
                    (
                        @AnalysisTypeId IS NULL
                        OR sr.AnalysisTypeId = @AnalysisTypeId
                    )

                    AND
                    (
                        @FromDate IS NULL
                        OR sr.RequestDate >= @FromDate
                    )

                    AND
                    (
                        @ToDate IS NULL
                        OR sr.RequestDate < DATEADD(DAY, 1, @ToDate)
                    );


                ------------------------------------------------------------
                -- 2. CHART DATA
                -- Group reports by month
                ------------------------------------------------------------

                SELECT
                    CONVERT(
                        CHAR(7),
                        sr.RequestDate,
                        120
                    ) AS Label,

                    COUNT(*) AS TotalReports,

                    SUM(
                        CASE
                            WHEN sr.Status = @CompletedStatus
                            THEN 1
                            ELSE 0
                        END
                    ) AS CompletedReports,

                    SUM(
                        CASE
                            WHEN sr.Status = @RejectedStatus
                            THEN 1
                            ELSE 0
                        END
                    ) AS RejectedReports

                FROM SampleRequests sr

                INNER JOIN Products p
                    ON p.Id = sr.ProductId

                INNER JOIN AnalysisTypes at
                    ON at.Id = sr.AnalysisTypeId

                LEFT JOIN Laboratories l
                    ON l.Id = sr.LaboratoryId

                WHERE sr.RequesterId = @RequesterId

                    AND
                    (
                        @Search IS NULL
                        OR @Search = ''
                        OR sr.RequestNumber LIKE '%' + @Search + '%'
                        OR p.Name LIKE '%' + @Search + '%'
                        OR at.Name LIKE '%' + @Search + '%'
                        OR l.Name LIKE '%' + @Search + '%'
                    )

                    AND
                    (
                        @ProductId IS NULL
                        OR sr.ProductId = @ProductId
                    )

                    AND
                    (
                        @AnalysisTypeId IS NULL
                        OR sr.AnalysisTypeId = @AnalysisTypeId
                    )

                    AND
                    (
                        @FromDate IS NULL
                        OR sr.RequestDate >= @FromDate
                    )

                    AND
                    (
                        @ToDate IS NULL
                        OR sr.RequestDate < DATEADD(DAY, 1, @ToDate)
                    )

                GROUP BY
                    CONVERT(
                        CHAR(7),
                        sr.RequestDate,
                        120
                    )

                ORDER BY
                    Label;


                ------------------------------------------------------------
                -- 3. PAGINATED REPORTS
                ------------------------------------------------------------

                SELECT
                    sr.Id,
                    sr.RequestNumber,

                    p.Name AS ProductName,

                    at.Name AS AnalysisTypeName,

                    l.Name AS LaboratoryName,

                    sr.Priority,
                    sr.Status,

                    sr.RequestDate,
                    sr.CompletionDate

                FROM SampleRequests sr

                INNER JOIN Products p
                    ON p.Id = sr.ProductId

                INNER JOIN AnalysisTypes at
                    ON at.Id = sr.AnalysisTypeId

                LEFT JOIN Laboratories l
                    ON l.Id = sr.LaboratoryId

                WHERE sr.RequesterId = @RequesterId

                    AND
                    (
                        @Search IS NULL
                        OR @Search = ''
                        OR sr.RequestNumber LIKE '%' + @Search + '%'
                        OR p.Name LIKE '%' + @Search + '%'
                        OR at.Name LIKE '%' + @Search + '%'
                        OR l.Name LIKE '%' + @Search + '%'
                    )

                    AND
                    (
                        @ProductId IS NULL
                        OR sr.ProductId = @ProductId
                    )

                    AND
                    (
                        @AnalysisTypeId IS NULL
                        OR sr.AnalysisTypeId = @AnalysisTypeId
                    )

                    AND
                    (
                        @FromDate IS NULL
                        OR sr.RequestDate >= @FromDate
                    )

                    AND
                    (
                        @ToDate IS NULL
                        OR sr.RequestDate < DATEADD(DAY, 1, @ToDate)
                    )

                ORDER BY
                    sr.RequestDate DESC,
                    sr.Id DESC

                OFFSET @Offset ROWS
                FETCH NEXT @PageSize ROWS ONLY;


                ------------------------------------------------------------
                -- 4. TOTAL RECORDS
                ------------------------------------------------------------

                SELECT
                    COUNT(*) AS TotalRecords

                FROM SampleRequests sr

                INNER JOIN Products p
                    ON p.Id = sr.ProductId

                INNER JOIN AnalysisTypes at
                    ON at.Id = sr.AnalysisTypeId

                LEFT JOIN Laboratories l
                    ON l.Id = sr.LaboratoryId

                WHERE sr.RequesterId = @RequesterId

                    AND
                    (
                        @Search IS NULL
                        OR @Search = ''
                        OR sr.RequestNumber LIKE '%' + @Search + '%'
                        OR p.Name LIKE '%' + @Search + '%'
                        OR at.Name LIKE '%' + @Search + '%'
                        OR l.Name LIKE '%' + @Search + '%'
                    )

                    AND
                    (
                        @ProductId IS NULL
                        OR sr.ProductId = @ProductId
                    )

                    AND
                    (
                        @AnalysisTypeId IS NULL
                        OR sr.AnalysisTypeId = @AnalysisTypeId
                    )

                    AND
                    (
                        @FromDate IS NULL
                        OR sr.RequestDate >= @FromDate
                    )

                    AND
                    (
                        @ToDate IS NULL
                        OR sr.RequestDate < DATEADD(DAY, 1, @ToDate)
                    );
                """;

            // ============================================================
            // CONNECTION
            // ============================================================

            var connectionString = _context.Database.GetConnectionString();

            if (string.IsNullOrWhiteSpace(connectionString))
            {
                throw new InvalidOperationException(
                    "Database connection string is not configured.");
            }

            await using var connection = new SqlConnection(connectionString);

            await connection.OpenAsync();

            

            try
            {
                await using var command = connection.CreateCommand();

                command.CommandText = sql;
                command.CommandType = CommandType.Text;

                // ========================================================
                // PARAMETERS
                // ========================================================

                AddParameter(
                    command,
                    "@RequesterId",
                    requesterId);

                AddParameter(
                    command,
                    "@Search",
                    string.IsNullOrWhiteSpace(search)
                        ? DBNull.Value
                        : search.Trim());

                AddParameter(
                    command,
                    "@ProductId",
                    productId.HasValue
                        ? productId.Value
                        : DBNull.Value);

                AddParameter(
                    command,
                    "@AnalysisTypeId",
                    analysisTypeId.HasValue
                        ? analysisTypeId.Value
                        : DBNull.Value);

                AddParameter(
                    command,
                    "@FromDate",
                    fromDate.HasValue
                        ? fromDate.Value
                        : DBNull.Value);

                AddParameter(
                    command,
                    "@ToDate",
                    toDate.HasValue
                        ? toDate.Value
                        : DBNull.Value);

                AddParameter(
                    command,
                    "@Page",
                    page);

                AddParameter(
                    command,
                    "@PageSize",
                    pageSize);

                // IMPORTANT:
                // Your enums are stored as NVARCHAR in SQL Server.
                // Therefore we MUST send their string values.

                AddParameter(
                    command,
                    "@CompletedStatus",
                    enRequestStatus.Completed.ToString());

                AddParameter(
                    command,
                    "@RejectedStatus",
                    enRequestStatus.Rejected.ToString());

                // ========================================================
                // EXECUTE
                // ========================================================

                await using var reader =
                    await command.ExecuteReaderAsync();

                // ========================================================
                // RESULT SET 1 - SUMMARY
                // ========================================================

                var summary = new ReportSummaryDto();

                if (await reader.ReadAsync())
                {
                    summary.TotalReports =
                        Convert.ToInt32(reader["TotalReports"]);

                    summary.CompletedReports =
                        Convert.ToInt32(reader["CompletedReports"]);

                    summary.PendingReports =
                        Convert.ToInt32(reader["PendingReports"]);

                    summary.RejectedReports =
                        Convert.ToInt32(reader["RejectedReports"]);

                    summary.AverageTurnaroundHours =
                        Convert.ToDouble(
                            reader["AverageTurnaroundHours"]);

                    summary.LastUpdated =
                        Convert.ToDateTime(
                            reader["LastUpdated"]);
                }

                // ========================================================
                // RESULT SET 2 - CHARTS
                // ========================================================

                await reader.NextResultAsync();

                var charts = new List<ReportChartPointDto>();

                while (await reader.ReadAsync())
                {
                    charts.Add(new ReportChartPointDto
                    {
                        Label =
                            reader["Label"]?.ToString()
                            ?? string.Empty,

                        TotalReports =
                            Convert.ToInt32(
                                reader["TotalReports"]),

                        CompletedReports =
                            Convert.ToInt32(
                                reader["CompletedReports"]),

                        RejectedReports =
                            Convert.ToInt32(
                                reader["RejectedReports"])
                    });
                }

                // ========================================================
                // RESULT SET 3 - REPORTS
                // ========================================================

                await reader.NextResultAsync();

                var reports = new List<ReportTableItemDto>();

                while (await reader.ReadAsync())
                {
                    reports.Add(new ReportTableItemDto
                    {
                        Id =
                            reader["Id"]?.ToString()
                            ?? string.Empty,

                        ReportNumber =
                            reader["RequestNumber"]?.ToString()
                            ?? string.Empty,

                        ProductName =
                            reader["ProductName"]?.ToString()
                            ?? string.Empty,

                        AnalysisTypeName =
                            reader["AnalysisTypeName"]?.ToString()
                            ?? string.Empty,

                        LaboratoryName =
                            reader["LaboratoryName"]?.ToString()
                            ?? string.Empty,

                        // SQL Server returns "Urgent", "Normal", etc.
                        Priority =
                            ParseEnum<enRequestPriority>(
                                reader["Priority"]),

                        // SQL Server returns "InProgress",
                        // "Completed", "Rejected", etc.
                        Status =
                            ParseEnum<enRequestStatus>(
                                reader["Status"]),

                        RequestDate =
                            Convert.ToDateTime(
                                reader["RequestDate"]),

                        // CompletionDate is nullable
                        CompletionDate =
                            reader["CompletionDate"] == DBNull.Value
                                ? null
                                : Convert.ToDateTime(
                                    reader["CompletionDate"])
                    });
                }

                // ========================================================
                // RESULT SET 4 - TOTAL RECORDS
                // ========================================================

                await reader.NextResultAsync();

                var totalRecords = 0;

                if (await reader.ReadAsync())
                {
                    totalRecords =
                        Convert.ToInt32(
                            reader["TotalRecords"]);
                }

                // ========================================================
                // PAGINATION
                // ========================================================

                var totalPages =
                    totalRecords == 0
                        ? 0
                        : (int)Math.Ceiling(
                            totalRecords / (double)pageSize);

                // ========================================================
                // FINAL DTO
                // ========================================================

                return new RequesterReportDto
                {
                    Summary = summary,

                    Charts = charts,

                    Reports = reports,

                    Pagination = new PaginationDto
                    {
                        Page = page,
                        PageSize = pageSize,
                        TotalPages = totalPages,
                        TotalRecords = totalRecords
                    }
                };
            }
            finally
            {
                await connection.CloseAsync();
            }
        }

        // ================================================================
        // ADD PARAMETER
        // ================================================================

        private static void AddParameter(DbCommand command,string name,object value)
        {
            var parameter = command.CreateParameter();

            parameter.ParameterName = name;
            parameter.Value = value ?? DBNull.Value;

            command.Parameters.Add(parameter);
        }

        // ================================================================
        // ENUM PARSER
        // ================================================================

        private static TEnum ParseEnum<TEnum>(object value) where TEnum : struct, Enum
        {
            var stringValue = value?.ToString();

            if (string.IsNullOrWhiteSpace(stringValue))
                throw new InvalidOperationException($"Unable to parse {typeof(TEnum).Name}. Value is null or empty.");

            if (Enum.TryParse<TEnum>(stringValue,ignoreCase: false,out var result))
                return result;
            

            throw new InvalidOperationException($"Unable to parse '{stringValue}' as {typeof(TEnum).Name}.");
        }



    }
}