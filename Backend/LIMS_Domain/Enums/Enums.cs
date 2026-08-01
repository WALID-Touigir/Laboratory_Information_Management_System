using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Domain.Enums
{
    public class Enums
    {
        public enum enRequestPriority
        {
            Low,
            Normal,
            High
        }

        public enum enRequestStatus
        {
            PendingReception,
            Received,
            InProgress,
            Completed,
            Rejected
        }

        public enum enUserRole
        {
            Administrator,
            Laboratory,
            Requester
        }
    }
}
