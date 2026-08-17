using System;
using System.Collections.Generic;
using System.Data;
using System.Text;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Laboratory.Interfaces;
using LIMS_Application.Reports.DTOs;
using LIMS_Application.Reports.DTOs.laboratory;
using LIMS_Application.Reports.DTOs.requester;
using LIMS_Application.Reports.Interfaces;
using LIMS_Application.Sample__Requests.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Reporting;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Reports
{
    public class ReportService : IRequesterReportService, ILaboratoryReportService
    {

        private readonly IRequesterReportRepository _requesterRepository;
        readonly ILaboratoryReportRepository _laboratoryRepository;
        private readonly IDatabaseContext _dbContext;
        private readonly IDocumentVerificationRepository _verificationRepository;
        private readonly IReportPdfGenerator _pdfGenerator;
        private readonly ICurrentUserService _currentUserService;
        private readonly ISampleRequestRepository _sampleRequestRepo;
        private readonly string _verificationBaseUrl;



        public ReportService(IRequesterReportRepository requesterrepository, ILaboratoryReportRepository labrepository,IDatabaseContext dbContext,ISampleRequestRepository sampleRequestRepository,
                             IDocumentVerificationRepository verificationRepository,IReportPdfGenerator pdfGenerator,ICurrentUserService currentUserService)
        {
            _requesterRepository = requesterrepository;
            _laboratoryRepository = labrepository;
            _dbContext = dbContext;
            _verificationRepository = verificationRepository;
            _pdfGenerator = pdfGenerator;
            _currentUserService = currentUserService;
            _sampleRequestRepo = sampleRequestRepository;

            _verificationBaseUrl = "http://localhost:5173/" ?? throw new InvalidOperationException( "Document verification base URL is not configured.");
        }


        public async Task<Result<VerificationDto>> VerifyReport(string token)
        {

            if (string.IsNullOrEmpty(token) )   return Result<VerificationDto>.Failure("Invalid Token !", Result.FailedReasonEnum.Validation);

            var result = await _laboratoryRepository.VerifyReport(token);

            if (result is null) return Result<VerificationDto>.Failure("Unauthorized Report !", Result.FailedReasonEnum.Unauthorized);

            return Result<VerificationDto>.Success(result);
        }

        public async Task<Result<RequesterReportDto>> GetReportsAsync(string? search,int? productId,int? analysisTypeId,DateTime? fromDate,DateTime? toDate,int page,int pageSize)
        {
            var user = await _currentUserService.GetCurrentUserAsync();

            if (user == null)
            {
                return Result<RequesterReportDto>.Failure("No Data Found, Due To Unauthorized User", Result.FailedReasonEnum.Unauthorized);
            }

            if (user.Role != enUserRole.Requester)
            {
                return Result<RequesterReportDto>.Failure("You don't have access to these reports.", Result.FailedReasonEnum.Forbidden);
            }

            // ============================================================
            // Validate pagination
            // ============================================================

            if (page < 1)
                page = 1;

            if (pageSize < 1)
                pageSize = 10;

            if (pageSize > 100)
                pageSize = 100;

            // ============================================================
            // Validate date range
            // ============================================================

            if (fromDate.HasValue && toDate.HasValue && fromDate.Value > toDate.Value)
            {
                return Result<RequesterReportDto>.Failure("FromDate cannot be greater than ToDate.",Result.FailedReasonEnum.BusinnessLogic);
            }

            // ============================================================
            // Get reports
            // ============================================================

            var reports = await _requesterRepository.GetReportsAsync(search,productId,analysisTypeId,fromDate,toDate,page,pageSize,user.Id);

            return Result<RequesterReportDto>.Success(reports);
        }

        public async Task<Result<ReportDetailsDto>> GetReportByIdAsync(string requestNumber)
        {
            if (string.IsNullOrWhiteSpace(requestNumber))
                return Result<ReportDetailsDto>.Failure("Request number is required.", Result.FailedReasonEnum.BusinnessLogic);


            var report = await _requesterRepository.GetReportByRequestNumberAsync(requestNumber);

            if (report == null)
                return Result<ReportDetailsDto>.Failure("No request Found.", Result.FailedReasonEnum.NotFound);



            return Result<ReportDetailsDto>.Success(report!);
        }

        public async Task<Result<byte[]>> DownloadPdfAsync(string requestNumber)
        {

            // ============================================================
            // 1. Authorization
            // ============================================================
            var user = await _currentUserService.GetCurrentUserAsync();
            if (user == null)
                return Result<byte[]>.Failure("Unauthorized Access.", Result.FailedReasonEnum.Forbidden);


            var request = await _sampleRequestRepo.GetByRequestNumberAsync(requestNumber);
            if (request == null)
                return Result<byte[]>.Failure("No request Found.", Result.FailedReasonEnum.NotFound);

            var isRequesterOwner = user.Id == request.RequesterId;
            var isLaboratoryOwner = user?.LaboratoryId == request.LaboratoryId;
            var isAdmin = user?.Role == enUserRole.Administrator;

            if (!isRequesterOwner && !isLaboratoryOwner && ! isAdmin)
                return Result<byte[]>.Failure("You do not have access to this Data.", Result.FailedReasonEnum.Forbidden);


            // ============================================================
            // 2. Get report
            // ============================================================

            var reportResult = await GetReportByIdAsync(requestNumber);

            if (reportResult.IsFailure)
            {
                return Result<byte[]>.Failure(reportResult.Error!, reportResult.Reason);
            }



            var report = reportResult.Value!;

            // ============================================================
            // 2. Make sure the report is completed
            // ============================================================

            if (report.Status != enRequestStatus.Completed)
            {
                return Result<byte[]>.Failure("The PDF report can only be downloaded for completed requests.", Result.FailedReasonEnum.BusinnessLogic);
            }

            // ============================================================
            // 3. Parse SampleRequest ID
            // ============================================================

            if (!int.TryParse(report.Id, out var sampleRequestId))
            {
                return Result<byte[]>.Failure("Invalid sample request identifier.",Result.FailedReasonEnum.DbRestriction);
            }

            // ============================================================
            // 4. Get existing verification token
            // ============================================================

            var verification = await _verificationRepository.GetBySampleRequestIdAsync(sampleRequestId);

            // ============================================================
            // 5. Create verification token if it doesn't exist
            // ============================================================

            if (verification == null)
            {
                verification = DocumentVerification.Create(sampleRequestId);

                await _verificationRepository.AddAsync(verification);

                var saveResult = await _dbContext.SaveChangesAsync();

                if (saveResult.IsFailure)
                {
                    return Result<byte[]>.Failure(saveResult.Error!, saveResult.Reason);
                }
            }

            // ============================================================
            // 6. Build verification URL
            // ============================================================

            var verificationUrl =
                $"{_verificationBaseUrl.TrimEnd('/')}" +
                $"/api/reports/verifyDocument" +
                $"?token={verification.VerificationToken}";

            // ============================================================
            // 7. Generate PDF
            // ============================================================

            try
            {
                var pdfBytes = _pdfGenerator.Generate(report, verificationUrl, verification.VerificationToken);

                if (pdfBytes == null || pdfBytes.Length == 0)
                {
                    return Result<byte[]>.Failure("Failed to generate the PDF document.", Result.FailedReasonEnum.DbRestriction);
                }

                return Result<byte[]>.Success(pdfBytes);
            }
            catch (Exception)
            {
                return Result<byte[]>.Failure("An error occurred while generating the PDF document.", Result.FailedReasonEnum.DbRestriction);
            }
        }


        //===============

        //===============





        public async Task<Result<ReportsLookupsDto>> GetLaboratoryLookupsAsync()
        {
            var lookups = await _laboratoryRepository.GetLookupsAsync();

            if (lookups is null)
            {
                return Result<ReportsLookupsDto>.Failure("Unable to retrieve report lookups.", Result.FailedReasonEnum.NotFound);
            }

            return Result<ReportsLookupsDto>.Success(lookups);
        }


        public async Task<Result<LaboratoryReportsDashboardDTO>> GetLaboratoryReportDashboardAsync(ReportsDashboardRequestDto request)
        {
            if (request is null)
                return Result<LaboratoryReportsDashboardDTO>.Failure("Dashboard request cannot be null.", Result.FailedReasonEnum.Validation);

            if (request.FromDate.HasValue &&
                request.ToDate.HasValue &&
                request.FromDate.Value > request.ToDate.Value)
            {
                return Result<LaboratoryReportsDashboardDTO>.Failure("FromDate cannot be greater than ToDate.", Result.FailedReasonEnum.Validation);
            }

            if (request.ProductId.HasValue &&
                request.ProductId.Value <= 0)
            {
                return Result<LaboratoryReportsDashboardDTO>.Failure("ProductId must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            if (request.AnalysisTypeId.HasValue &&
                request.AnalysisTypeId.Value <= 0)
            {
                return Result<LaboratoryReportsDashboardDTO>.Failure("AnalysisTypeId must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            if (request.LaboratoryId.HasValue &&
                request.LaboratoryId.Value <= 0)
            {
                return Result<LaboratoryReportsDashboardDTO>.Failure("LaboratoryId must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            var dashboard = await _laboratoryRepository.GetDashboardAsync(
                request.FromDate,
                request.ToDate,
                request.ProductId,
                request.AnalysisTypeId,
                request.LaboratoryId);

            return Result<LaboratoryReportsDashboardDTO>.Success(dashboard);
        }

        public async Task<Result<ReportArchiveResponseDto>> GetLaboratoryArchiveAsync(ReportArchiveRequestDto request)
        {
            if (request is null)
            {
                return Result<ReportArchiveResponseDto>.Failure("Archive request cannot be null.", Result.FailedReasonEnum.Validation);
            }

            // ============================================================
            // Pagination validation
            // ============================================================

            if (request.Page <= 0)
            {
                return Result<ReportArchiveResponseDto>.Failure("Page must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            if (request.PageSize <= 0)
            {
                return Result<ReportArchiveResponseDto>.Failure("PageSize must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            if (request.PageSize > 100)
            {
                return Result<ReportArchiveResponseDto>.Failure("PageSize cannot exceed 100.", Result.FailedReasonEnum.Validation);
            }

            // ============================================================
            // Date validation
            // ============================================================

            if (request.FromDate.HasValue &&
                request.ToDate.HasValue &&
                request.FromDate.Value > request.ToDate.Value)
            {
                return Result<ReportArchiveResponseDto>.Failure("FromDate cannot be greater than ToDate.", Result.FailedReasonEnum.Validation);
            }

            // ============================================================
            // Filter validation
            // ============================================================

            if (request.ProductId.HasValue &&
                request.ProductId.Value <= 0)
            {
                return Result<ReportArchiveResponseDto>.Failure("ProductId must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            if (request.AnalysisTypeId.HasValue &&
                request.AnalysisTypeId.Value <= 0)
            {
                return Result<ReportArchiveResponseDto>.Failure("AnalysisTypeId must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            if (request.LaboratoryId.HasValue &&
                request.LaboratoryId.Value <= 0)
            {
                return Result<ReportArchiveResponseDto>.Failure("LaboratoryId must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            // ============================================================
            // Search normalization
            // ============================================================

            request.Search = string.IsNullOrWhiteSpace(request.Search)
                ? null
                : request.Search.Trim();

            // ============================================================
            // Repository
            // ============================================================

            var archive = await _laboratoryRepository.GetArchiveAsync(
                request.Page,
                request.PageSize,
                request.Search,
                request.ProductId,
                request.AnalysisTypeId,
                request.LaboratoryId,
                request.Status,
                request.FromDate,
                request.ToDate);

            return Result<ReportArchiveResponseDto>.Success(archive);
        }




    }
}
