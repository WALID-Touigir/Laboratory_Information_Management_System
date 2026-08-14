using LIMS_API.Controllers.Common;
using LIMS_Application.Completed__Analysis.DTOs;
using LIMS_Application.Completed__Analysis.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Laboratory
{
    [ApiController]
    [Route("api/laboratory/completed-analyses")]
    [Authorize(Roles = "laboratory")]

    public class CompletedAnalysisController : BaseApiController
    {
        private readonly ICompletedAnalysisService _completedAnalysisService;

        public CompletedAnalysisController(ICompletedAnalysisService completedAnalysisService)
        {
            _completedAnalysisService = completedAnalysisService;
        }

        //==========================================================
        // GET LOOKUPS
        //==========================================================

        [HttpGet("lookups")]
        public async Task<ActionResult<CompletedAnalysisLookupDto>> GetLookups()
        {
            var result = await _completedAnalysisService.GetLookupsAsync();

            return HandleResult(result);
        }

        //==========================================================
        // GET COMPLETED ANALYSES
        //==========================================================

        [HttpGet]
        public async Task<ActionResult<CompletedAnalysesResponseDto>> GetCompletedAnalyses( [FromQuery] CompletedAnalysisQueryRequestDto request)
        {
            var result = await _completedAnalysisService.GetCompletedAnalysesAsync(request);

            return HandleResult(result);
        }

        //==========================================================
        // GET DETAILS
        //==========================================================

        [HttpGet("{requestNumber}")]
        public async Task<ActionResult<CompletedAnalysisReportDetailsDto>> GetDetails( string requestNumber)
        {
            var result = await _completedAnalysisService.GetDetailsAsync(requestNumber);

            return HandleResult(result);
        }
    }
}