
using LIMS_Application.Analysis__Type.DTOs;
using LIMS_Application.AnalysisTypes.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    public class AnalysisTypesController : ControllerBase
    {

        private readonly IAnalysisTypeService _analysisTypeService;


        public AnalysisTypesController(IAnalysisTypeService analysisTypeService)
        {
            _analysisTypeService = analysisTypeService;
        }




        [HttpGet("api/analysis-types/names")]
        public async Task<ActionResult<IEnumerable<AnalysisTypeCatalogDto>>> GetAllAnalysisName()
        {
            var result = await _analysisTypeService.GetAllAnalysisCatalogAsync();


            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound
                        => NotFound(result.Error),

                    _ => BadRequest(result.Error)
                };
            }


            return Ok(result.Value);

        }


        // GET api/admin/analysis-types
        [HttpGet("api/admin/analysis-types")]
        public async Task<ActionResult<IEnumerable<AnalysisTypeDto>>> GetAll()
        {

            var result = await _analysisTypeService.GetAllAsync();


            if (result.IsFailure)
            {
                return BadRequest(result.Error);
            }


            return Ok(result.Value);
        }





        // GET api/admin/analysis-types/{id}
        [HttpGet("api/admin/analysis-types/{id}")]
        public async Task<ActionResult<AnalysisTypeDto>> GetById(int id)
        {

            var result = await _analysisTypeService.GetByIdAsync(id);


            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound
                        => NotFound(result.Error),

                    _ => BadRequest(result.Error)
                };
            }


            return Ok(result.Value);
        }





        // POST api/admin/analysis-types
        [HttpPost("api/admin/analysis-types")]
        public async Task<ActionResult<AnalysisTypeDto>> Create(CreateAnalysisTypeRequest request)
        {

            var result = await _analysisTypeService.CreateAsync(request);


            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.BusinnessLogic
                        => Conflict(result.Error),

                    Result.FailedReasonEnum.Validation
                        => BadRequest(result.Error),

                    _ => BadRequest(result.Error)
                };
            }


            return CreatedAtAction(
                nameof(GetById),
                new { id = result.Value!.Id },
                result.Value);
        }





        // PUT api/admin/analysis-types/{id}
        [HttpPut("api/admin/analysis-types/{id}")]
        public async Task<ActionResult<AnalysisTypeDto>> Update(
            int id,
            UpdateAnalysisTypeRequest request)
        {

            var result = await _analysisTypeService.UpdateAsync(id, request);


            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound
                        => NotFound(result.Error),

                    Result.FailedReasonEnum.Validation
                        => BadRequest(result.Error),

                    _ => BadRequest(result.Error)
                };
            }


            return Ok(result.Value);
        }





        // DELETE api/admin/analysis-types/{id}
        [HttpDelete("api/admin/analysis-types/{id}")]
        public async Task<IActionResult> Delete(int id)
        {

            var result = await _analysisTypeService.DeleteAsync(id);


            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound
                        => NotFound(result.Error),

                    Result.FailedReasonEnum.Forbidden
                        => StatusCode(
                            StatusCodes.Status403Forbidden,
                            result.Error),

                    _ => BadRequest(result.Error)
                };
            }


            return NoContent();
        }
        
        



        // GET api/phases/{phaseId}/analysis-types
        [HttpGet("/api/phases/{phaseId}/analysis-types")]
        public async Task<ActionResult<IEnumerable<AnalysisTypeDto>>> GetByPhase(int phaseId)
        {

            var result = await _analysisTypeService.GetByPhaseAsync(phaseId);



            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound
                        => NotFound(result.Error),

                    _ => BadRequest(result.Error)
                };
            }


            return Ok(result.Value);
        }
    }
}