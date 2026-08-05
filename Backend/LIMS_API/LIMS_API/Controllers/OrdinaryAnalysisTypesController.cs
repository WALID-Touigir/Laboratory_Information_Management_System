
using LIMS_API.Infrastructure;
using LIMS_Application.Analysis__Type.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers;

[ApiController]
[Route("api/analysis-types")]
public class OrdinaryAnalysisTypesController : ControllerBase
{
    [HttpGet("names")]
    public ActionResult<IEnumerable<AnalysisTypeCatalogDto>> GetAllAnalysisName()
    {
        var respond = MockDatabase.AnalysisTypes.Select(x => new AnalysisTypeCatalogDto
        {
            Id = x.Id,
            Name = x.Name
        });

        return Ok(respond);
    
    }
}
