using LIMS_API.Controllers.Admin.DTOs;
using LIMS_API.Controllers.Requester_DTOs;
using LIMS_API.Infrastructure;
using LIMS_Application.Collection__Point.DTOs;
using LIMS_Application.Collection__Point.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Mvc;
using static LIMS_API.Enums.SampleRequestEnums;

namespace LIMS_API.Controllers.Requester
{
    [ApiController]
    [Route("api/admin/collection-points")]
    public class CollectionPointsController : ControllerBase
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
        public async Task<ActionResult<IEnumerable<CollectionPointDto>>> GetAll()
        {
            var result = await _collectionPointService.GetAllAsync();

            if(result.IsFailure)
                return BadRequest(result.Value);
            return Ok(result.Value);
           
        }

        //====================================================
        // GET BY ID
        //====================================================

        [HttpGet("{id}")]
        public async Task<ActionResult<CollectionPointDto>> GetById(int id)
        {

            var result = await _collectionPointService.GetByIdAsync(id);

            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return Ok(result.Value);

        }

        //====================================================
        // CREATE
        //====================================================

        [HttpPost]
        public async Task<ActionResult<CollectionPointDto>> Create(CreateCollectionPointRequest request)
        {

            var result = await _collectionPointService.CreateAsync(request);

            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.DbRestriction => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return Ok(result.Value);
        }

        //====================================================
        // UPDATE
        //====================================================

        [HttpPut("{id}")]
        public async Task<ActionResult<CollectionPointDto>> Update(int id,UpdateCollectionPointRequest request)
        {

            var result = await _collectionPointService.UpdateAsync(id,request);

            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return Ok(result.Value);
        }

        //====================================================
        // DELETE
        //====================================================

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _collectionPointService.DeleteAsync(id);

            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return Ok(result.IsSuccess);
        }
    }
}