using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Domain.Common
{
    public abstract class BaseEntity
    {
        public int Id { get; set; }
    }

    public abstract class AuditableEntity : BaseEntity
    {
        public DateTime CreatedAt { get; set; }

        public int CreatedBy { get; set; }

        public DateTime? UpdatedAt { get; set; }

        public int? UpdatedBy { get; set; }
    }
}
