using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Reports.DTOs.requester;

namespace LIMS_Application.Reports.Interfaces
{
    public interface IReportPdfGenerator
    {
        byte[] Generate(ReportDetailsDto report, string verificationUrl, Guid verificationToken);
    }
}
