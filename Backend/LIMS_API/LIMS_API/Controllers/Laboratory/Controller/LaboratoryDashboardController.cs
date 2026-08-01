using global::LIMS_API.Controllers.Laboratory.DTOs;
using global::LIMS_API.Infrastructure;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Laboratory.Controller
{
    [ApiController]
    [Route("api/laboratory/dashboard")]
    //[Authorize(Roles = "Laboratory")]
    public class LaboratoryDashboardController : ControllerBase
    {
        [HttpGet]
        public ActionResult<LaboratoryDashboardResponse> GetDashboard(
            [FromQuery] string? search,
            [FromQuery] int? productId,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            // In V1 this comes from MockDatabase.
            // Later it will come from the authenticated laboratory employee.

            IEnumerable<LaboratoryWorkQueueItemDto> query = MockDatabase.LaboratoryWorkQueue;

            // Search
            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(x =>
                    x.RequestId.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                    x.ProductName.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                    x.AnalysisType.Contains(search, StringComparison.OrdinalIgnoreCase));
            }

            // Product filter
            if (productId.HasValue)
            {
                var product = MockDatabase.Products
                    .FirstOrDefault(x => x.Id == productId.Value);

                if (product != null)
                {
                    query = query.Where(x =>
                        x.ProductName.Equals(product.Name,
                            StringComparison.OrdinalIgnoreCase));
                }
            }


            var totalRecords = query.Count();

            var items = query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            var response = new LaboratoryDashboardResponse
            {
                Summary = MockDatabase.LaboratorySummary,

                Environment = MockDatabase.LaboratoryEnvironment,

                WorkQueue = items,

                Pagination = new PaginationDto
                {
                    Page = page,
                    PageSize = pageSize,
                    TotalRecords = totalRecords,
                    TotalPages = (int)Math.Ceiling((double)totalRecords / pageSize)
                }
            };

            return Ok(response);
        }
    }
    
}
