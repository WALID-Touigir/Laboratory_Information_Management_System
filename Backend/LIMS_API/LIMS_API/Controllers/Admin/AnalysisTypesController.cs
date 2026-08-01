using LIMS_API.Controllers.Admin.DTOs;
using LIMS_API.Infrastructure;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers;

[ApiController]
[Route("api/admin/analysis-types")]
public class AnalysisTypesController : ControllerBase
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

    [HttpGet]
    public ActionResult<IEnumerable<AnalysisTypeDto>> GetAll()
    {
        return Ok(MockDatabase.AnalysisTypes);
    }

    [HttpGet("{id}")]
    public ActionResult<AnalysisTypeDto> GetById(int id)
    {
        var item = MockDatabase.AnalysisTypes.FirstOrDefault(x => x.Id == id);

        if (item == null)
            return NotFound();

        return Ok(item);
    }

    [HttpPost]
    public ActionResult<AnalysisTypeDto> Create(CreateAnalysisTypeRequest request)
    {
        var dto = new AnalysisTypeDto
        {
            Id = MockDatabase.AnalysisTypes.Any() ? MockDatabase.AnalysisTypes.Max(x => x.Id) + 1 : 1,
            Name = request.Name,
            Methodology = request.Methodology ?? "Visual Inspection",
            Description = request.Description,
            Unit = request.Unit ?? "%",
            Target = request.Target ?? "Complies",
            PhaseIds = request.PhaseIds,
            CreatedAt = DateTime.UtcNow
        };

        MockDatabase.AnalysisTypes.Add(dto);

        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPut("{id}")]
    public ActionResult<AnalysisTypeDto> Update(int id, UpdateAnalysisTypeRequest request)
    {
        var item = MockDatabase.AnalysisTypes.FirstOrDefault(x => x.Id == id);

        if (item == null)
            return NotFound();

        item.Name = request.Name;
        item.Methodology = request.Methodology ?? "Visual Inspection";
        item.Description = request.Description;
        item.Unit = request.Unit ?? "%";
        item.Target = request.Target ?? "Complies";
        item.PhaseIds = request.PhaseIds;

        return Ok(item);
    }

    [HttpDelete("{id}")]
    public IActionResult Delete(int id)
    {
        var item = MockDatabase.AnalysisTypes.FirstOrDefault(x => x.Id == id);

        if (item == null)
            return NotFound();

        MockDatabase.AnalysisTypes.Remove(item);

        return NoContent();
    }
    // GET api/phases/{phaseId}/analysis-types
    [HttpGet("/api/phases/{phaseId}/analysis-types")]
    public ActionResult<IEnumerable<AnalysisTypeDto>> GetByPhase(int phaseId)
    {
        var analyses = MockDatabase.AnalysisTypes
            .Where(x => x.PhaseIds.Contains(phaseId))
            .ToList();

        return Ok(analyses);
    }



}