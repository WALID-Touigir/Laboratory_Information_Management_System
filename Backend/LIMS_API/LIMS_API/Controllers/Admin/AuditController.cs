using LIMS_API.Controllers.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Authorize]
    [Route("api/admin/audit-logs")]
    public class AuditController : BaseApiController
    {
        [HttpGet]
        public async Task<ActionResult> GetAdminAudit()
        {
            return NoContent();
        }
    }
}
