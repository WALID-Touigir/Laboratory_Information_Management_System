
using LIMS_API.Controllers.Common;
using LIMS_Application.Analysis__Type.DTOs;
using LIMS_Application.AnalysisTypes.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Authorize]
    public class AnalysisTypesController : BaseApiController
    {

        private readonly IAnalysisTypeService _analysisTypeService;


        public AnalysisTypesController(IAnalysisTypeService analysisTypeService)
        {
            _analysisTypeService = analysisTypeService;
        }




        [HttpGet("api/analysis-types/names")]
        public async Task<ActionResult<List<AnalysisTypeCatalogDto>>> GetAllAnalysisName()
        {
            var result = await _analysisTypeService.GetAllAnalysisCatalogAsync();

            return HandleResult(result);
        }


        // GET api/admin/analysis-types
        [HttpGet("api/admin/analysis-types")]
        public async Task<ActionResult<List<AnalysisTypeDto>>> GetAll()
        {

            var result = await _analysisTypeService.GetAllWithParametersAsync();

            return HandleResult(result);
        }





        // GET api/admin/analysis-types/{id}
        [HttpGet("api/admin/analysis-types/{id}")]
        public async Task<ActionResult<AnalysisTypeDto>> GetById(int id)
        {

            var result = await _analysisTypeService.GetByIdWithParametersAsync(id);

            return HandleResult(result);
        }





        // POST api/admin/analysis-types
        [HttpPost("api/admin/analysis-types")]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<AnalysisTypeDto>> Create(CreateAnalysisTypeRequest request)
        {

            var result = await _analysisTypeService.CreateAsync(request);


            if (result.IsFailure)
                return HandleResult(result);
            


            return CreatedAtAction(
                nameof(GetById),
                new { id = result.Value!.Id },
                result.Value);
        }





        // PUT api/admin/analysis-types/{id}
        [HttpPut("api/admin/analysis-types/{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<AnalysisTypeDto>> Update(int id, UpdateAnalysisTypeRequest request)
        {

            var result = await _analysisTypeService.UpdateAsync(id, request);

            return HandleResult(result);
        }





        // DELETE api/admin/analysis-types/{id}
        [HttpDelete("api/admin/analysis-types/{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<IActionResult> Delete(int id)
        {

            var result = await _analysisTypeService.DeleteAsync(id);
            return HandleResult(result);

        }





        // GET api/phases/{phaseId}/analysis-types
        [HttpGet("/api/phases/{phaseId}/analysis-types")]
        public async Task<ActionResult<List<AnalysisTypeDto>>> GetByPhase(int phaseId)
        {

            var result = await _analysisTypeService.GetByPhaseAsync(phaseId);

            return HandleResult(result);

        }
    }
}