
using LIMS_API.Controllers.Common;
using LIMS_Application.Collection__Point.DTOs;
using LIMS_Application.Collection__Point.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Requester
{
    [ApiController]
    [Route("api/admin/collection-points")]
    [Authorize]
    public class CollectionPointsController : BaseApiController
    {

        private readonly ICollectionPointService _collectionPointService;
        public CollectionPointsController(ICollectionPointService collectionPointService)
        {
            _collectionPointService = collectionPointService;
        }

        //====================================================
        // GET ALL
        //====================================================

        [HttpGet]
        public async Task<ActionResult<List<CollectionPointDto>>> GetAll()
        {
            var result = await _collectionPointService.GetAllAsync();

            return HandleResult(result);

        }

        //====================================================
        // GET BY ID
        //====================================================

        [HttpGet("{id}")]
        public async Task<ActionResult<CollectionPointDto>> GetById(int id)
        {

            var result = await _collectionPointService.GetByIdAsync(id);

            return HandleResult(result);
        }

        //====================================================
        // CREATE
        //====================================================

        [HttpPost]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<CollectionPointDto>> Create(CreateCollectionPointRequest request)
        {

            var result = await _collectionPointService.CreateAsync(request);

            return HandleResult(result);
        }

            //====================================================
            // UPDATE
            //====================================================

            [HttpPut("{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<CollectionPointDto>> Update(int id,UpdateCollectionPointRequest request)
        {

            var result = await _collectionPointService.UpdateAsync(id,request);

            return HandleResult(result);

        }

        //====================================================
        // DELETE
        //====================================================

        [HttpDelete("{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<IActionResult> Delete(int id)
        {
            var result = await _collectionPointService.DeleteAsync(id);

            return HandleResult(result);

        }
    }
}