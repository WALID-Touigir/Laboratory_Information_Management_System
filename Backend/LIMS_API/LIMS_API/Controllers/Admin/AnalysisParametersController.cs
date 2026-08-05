using LIMS_API.Controllers.Admin.DTOs;
using LIMS_Application.Analysis__Parameter.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers;

[ApiController]
[Route("api/admin/analysis-parameters")]
public class AnalysisParametersController : ControllerBase
{
    private static readonly List<AnalysisParameterDto> Parameters =
    [
        new AnalysisParameterDto
        {
            Id = 1,
            Name = "Lead Trace",
            AnalysisTypeId = 2,
            Unit = "ppm",
            MinimumValue = 0,
            MaximumValue = 0.05m,
            DisplayOrder = 1
        }
    ];

    [HttpGet]
    public ActionResult<IEnumerable<AnalysisParameterDto>> GetAll()
    {
        return Ok(Parameters);
    }

    [HttpGet("{id}")]
    public ActionResult<AnalysisParameterDto> GetById(int id)
    {
        var item = Parameters.FirstOrDefault(x => x.Id == id);

        if (item == null)
            return NotFound();

        return Ok(item);
    }

    [HttpPost]
    public ActionResult<AnalysisParameterDto> Create(CreateAnalysisParameterRequest request)
    {
        var dto = new AnalysisParameterDto
        {
            Id = Parameters.Any() ? Parameters.Max(x => x.Id) + 1 : 1,
            Name = request.Name,
            AnalysisTypeId = request.AnalysisTypeId,
            Unit = request.Unit,
            MinimumValue = request.MinVal,
            MaximumValue = request.MaxVal,
            DisplayOrder = request.DisplayOrder
        };

        Parameters.Add(dto);

        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPut("{id}")]
    public ActionResult<AnalysisParameterDto> Update(int id, UpdateAnalysisParameterRequest request)
    {
        var item = Parameters.FirstOrDefault(x => x.Id == id);

        if (item == null)
            return NotFound();

        item.Name = request.Name;
        item.AnalysisTypeId = request.AnalysisTypeId;
        item.Unit = request.Unit;
        item.MinimumValue = request.MinVal;
        item.MaximumValue = request.MaxVal;
        item.DisplayOrder = request.DisplayOrder;

        return Ok(item);
    }

    [HttpDelete("{id}")]
    public IActionResult Delete(int id)
    {
        var item = Parameters.FirstOrDefault(x => x.Id == id);

        if (item == null)
            return NotFound();

        Parameters.Remove(item);

        return NoContent();
    }
}