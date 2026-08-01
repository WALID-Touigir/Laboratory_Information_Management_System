using LIMS_API.Controllers.Admin.DTOs;
using LIMS_API.Controllers.Requester_DTOs;
using LIMS_API.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using static LIMS_API.Enums.SampleRequestEnums;

namespace LIMS_API.Controllers.Requester
{
    [ApiController]
    [Route("api/admin/collection-points")]
    public class CollectionPointsController : ControllerBase
    {
       
        //====================================================
        // GET ALL
        //====================================================

        [HttpGet]
        public ActionResult<IEnumerable<CollectionPointDto>> GetAll()
        {
            return Ok(MockDatabase.CollectionPoints);
        }

        //====================================================
        // GET BY ID
        //====================================================

        [HttpGet("{id}")]
        public ActionResult<CollectionPointDto> GetById(int id)
        {
            var item = MockDatabase.CollectionPoints.FirstOrDefault(x => x.Id == id);

            if (item == null)
                return NotFound();

            return Ok(item);
        }

        //====================================================
        // CREATE
        //====================================================

        [HttpPost]
        public ActionResult<CollectionPointDto> Create(CreateCollectionPointRequest request)
        {
            var dto = new CollectionPointDto
            {
                Id = MockDatabase.CollectionPoints.Any()
                    ? MockDatabase.CollectionPoints.Max(x => x.Id) + 1
                    : 1,

                Name = request.Name,
                IsActive = request.IsActive
            };

            MockDatabase.CollectionPoints.Add(dto);

            return CreatedAtAction(
                nameof(GetById),
                new { id = dto.Id },
                dto);
        }

        //====================================================
        // UPDATE
        //====================================================

        [HttpPut("{id}")]
        public ActionResult<CollectionPointDto> Update(
            int id,
            UpdateCollectionPointRequest request)
        {
            var item = MockDatabase.CollectionPoints.FirstOrDefault(x => x.Id == id);

            if (item == null)
                return NotFound();

            item.Name = request.Name;
            item.IsActive = request.IsActive;

            return Ok(item);
        }

        //====================================================
        // DELETE
        //====================================================

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var item = MockDatabase.CollectionPoints.FirstOrDefault(x => x.Id == id);

            if (item == null)
                return NotFound();

            MockDatabase.CollectionPoints.Remove(item);

            return NoContent();
        }
    }
}