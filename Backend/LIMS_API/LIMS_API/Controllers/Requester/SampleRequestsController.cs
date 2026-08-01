using System.Security.Claims;
using LIMS_API.Controllers.Authentication;
using LIMS_API.Controllers.Requester_DTOs;
using LIMS_API.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using static LIMS_API.Enums.SampleRequestEnums;

namespace LIMS_API.Controllers
{

    [ApiController]
    [Route("api/sample-requests")]
    public class SampleRequestsController : ControllerBase
    {
        // Temporary until JWT authentication is implemented
        private const string CurrentRequesterId = "requester-1";

        // Temporary in-memory storage
        private static List<SampleRequestDto> SampleRequests => MockDatabase.SampleRequests;

        //==================================================
        // GET ALL
        //==================================================

        [HttpGet]
        public ActionResult<IEnumerable<SampleRequestDto>> GetAll()
        {
            var requests = SampleRequests
                .Where(r => r.RequesterId == CurrentRequesterId)
                .OrderByDescending(r => r.RequestDate)
                .ToList();

            return Ok(requests);
        }

        //==================================================
        // GET BY ID
        //==================================================

        [HttpGet("{id}")]
        public ActionResult<SampleRequestDto> GetById(string id)
        {

            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            var request = SampleRequests.FirstOrDefault(r => r.Id == id && (r.RequesterId == CurrentRequesterId || role != enRoles.enRole.Requester.ToString()));

            if (request == null)
                return NotFound();

            return Ok(request);
        }

        //==================================================
        // CREATE
        //==================================================


        [HttpPost]
        public ActionResult<SampleRequestDto> Create([FromBody] CreateSampleRequest request)
        {
            var product = MockDatabase.Products
                .FirstOrDefault(x => x.Id == request.ProductId);

            var phase = MockDatabase.Phases
                .FirstOrDefault(x => x.Id == request.ProductPhaseId);

            var analysis = MockDatabase.AnalysisTypes
                .FirstOrDefault(x => x.Id == request.AnalysisTypeId);

            var collectionPoint = MockDatabase.CollectionPoints
                .FirstOrDefault(x => x.Id == request.CollectionPointId);

            if (product == null ||
                phase == null ||
                analysis == null ||
                collectionPoint == null)
            {
                return BadRequest("One or more referenced entities do not exist.");
            }

            var dto = new SampleRequestDto
            {
                Id = $"REQ-{DateTime.UtcNow.Year}-{SampleRequests.Count + 1:D4}",

                ProductId = product.Id,
                ProductName = product.Name,

                ProductPhaseId = phase.Id,
                ProductPhaseName = phase.Name,

                AnalysisTypeId = analysis.Id,
                AnalysisTypeName = analysis.Name,

                CollectionPointId = collectionPoint.Id,
                CollectionPointName = collectionPoint.Name,

                Priority = request.Priority,

                Status = RequestStatus.PendingReception,

                Notes = request.Notes,

                RequestDate = DateTime.UtcNow,

                RequesterId = CurrentRequesterId
            };

            SampleRequests.Add(dto);

            return CreatedAtAction(
                nameof(GetById),
                new { id = dto.Id },
                dto);
        }

        //==================================================
        // UPDATE
        //==================================================

        [HttpPut("{id}")]
        public ActionResult<SampleRequestDto> Update(string id,UpdateSampleRequest request)
        {
            var existing = SampleRequests.FirstOrDefault(r =>
                r.Id == id &&
                r.RequesterId == CurrentRequesterId);

            if (existing == null)
                return NotFound();

            if (existing.Status != RequestStatus.PendingReception)
            {
                return BadRequest(
                    "Only requests in PendingReception status can be edited.");
            }

            var product = MockDatabase.Products
                .FirstOrDefault(x => x.Id == request.ProductId);

            var phase = MockDatabase.Phases
                .FirstOrDefault(x => x.Id == request.ProductPhaseId);

            var analysis = MockDatabase.AnalysisTypes
                .FirstOrDefault(x => x.Id == request.AnalysisTypeId);

            var collectionPoint = MockDatabase.CollectionPoints
                .FirstOrDefault(x => x.Id == request.CollectionPointId);

            if (product == null ||
                phase == null ||
                analysis == null ||
                collectionPoint == null)
            {
                return BadRequest("One or more referenced entities do not exist.");
            }

            existing.ProductId = product.Id;
            existing.ProductName = product.Name;

            existing.ProductPhaseId = phase.Id;
            existing.ProductPhaseName = phase.Name;

            existing.AnalysisTypeId = analysis.Id;
            existing.AnalysisTypeName = analysis.Name;

            existing.CollectionPointId = collectionPoint.Id;
            existing.CollectionPointName = collectionPoint.Name;

            existing.Priority = request.Priority;
            existing.Notes = request.Notes;

            return Ok(existing);
        }

        //==================================================
        // DELETE
        //==================================================

        [HttpDelete("{id}")]
        public IActionResult Delete(string id)
        {
            var existing = SampleRequests.FirstOrDefault(r =>
                r.Id == id &&
                r.RequesterId == CurrentRequesterId);

            if (existing == null)
                return NotFound();

            if (existing.Status != RequestStatus.PendingReception)
            {
                return BadRequest(
                    "Only requests in PendingReception status can be deleted.");
            }

            SampleRequests.Remove(existing);

            return Ok();
        }
    }

}