using LIMS_API.Controllers.Admin.DTOs;
using LIMS_API.Infrastructure;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers;

[ApiController]
[Route("api/analysis-types")]
public class OrdinaryAnalysisTypesController : ControllerBase
{
    [HttpGet("names")]
    public ActionResult<IEnumerable<AnalysisTypeDTO>> GetAllAnalysisName()
    {
        var respond = MockDatabase.AnalysisTypes.Select(x => new AnalysisTypeDTO
        {
            Id = x.Id,
            Name = x.Name
        });

        return Ok(respond);
    
    }
}
