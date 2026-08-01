using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Domain.Entities.Security
{
    public class User : AuditableEntity
    {

        public string PublicId { get; set; } = null!;
        public int? LaboratoryId { get; set; }
        public Laboratory? Laboratory { get; set; }
        public string FullName { get; set; } = null!;

        public string Email { get; set; } = null!;

        public string PasswordHash { get; set; } = null!;

        public bool IsActive { get; set; } = true;

        public enUserRole Role { get; set; }

        public string Title { get; set; } = null!;

        public string? Department { get; set; } = null;

        public ICollection<SampleRequest> CreatedSampleRequests { get; set; }
            = new List<SampleRequest>();


        public ICollection<SampleRequest> UpdatedSampleRequests { get; set; }
            = new List<SampleRequest>();
    }
}
