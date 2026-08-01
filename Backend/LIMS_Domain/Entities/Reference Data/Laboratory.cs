using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;
using LIMS_Domain.Entities.Security;

namespace LIMS_Domain.Entities
{
    public class Laboratory : BaseEntity
    {
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        // Navigation Properties


        public ICollection<User> Users { get; set; } = new List<User>();
        public ICollection<SampleRequest> SampleRequests { get; set; }
            = new List<SampleRequest>();
    }
}
