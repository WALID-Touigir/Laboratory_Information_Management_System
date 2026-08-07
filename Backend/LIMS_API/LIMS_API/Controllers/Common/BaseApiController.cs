using LIMS_Domain.Common;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Common
{
    [ApiController]
    public abstract class BaseApiController : ControllerBase
    {
        protected ActionResult<T> HandleResult<T>(Result<T> result)
        {
            if (result.IsSuccess)
                return Ok(result.Value);

            return result.Reason switch
            {
                Result.FailedReasonEnum.NotFound =>
                    NotFound(result.Error),

                Result.FailedReasonEnum.Unauthorized =>
                    Unauthorized(result.Error),

                Result.FailedReasonEnum.Forbidden =>
                    StatusCode(StatusCodes.Status403Forbidden, result.Error),

                Result.FailedReasonEnum.DbRestriction =>
                    StatusCode(StatusCodes.Status500InternalServerError, result.Error),

                Result.FailedReasonEnum.BusinnessLogic =>
                    BadRequest(result.Error),

                _ =>
                    BadRequest(result.Error)
            };
        }

        protected IActionResult HandleResult(Result result)
        {
            if (result.IsSuccess)
                return Ok();

            return result.Reason switch
            {
                Result.FailedReasonEnum.NotFound =>
                    NotFound(result.Error),

                Result.FailedReasonEnum.Unauthorized =>
                    Unauthorized(result.Error),

                Result.FailedReasonEnum.Forbidden =>
                    StatusCode(StatusCodes.Status403Forbidden, result.Error),

                Result.FailedReasonEnum.DbRestriction =>
                    StatusCode(StatusCodes.Status500InternalServerError, result.Error),

                Result.FailedReasonEnum.BusinnessLogic =>
                    BadRequest(result.Error),

                _ =>
                    BadRequest(result.Error)
            };
        }
    }
}