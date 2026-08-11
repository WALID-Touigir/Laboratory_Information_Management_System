using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Entities.Reporting;

namespace LIMS_Application.Reports.Interfaces
{
    public interface IDocumentVerificationRepository
    {
        Task<DocumentVerification?> GetBySampleRequestIdAsync(int sampleRequestId);

        Task<DocumentVerification?> GetByTokenAsync(Guid verificationToken);

        Task AddAsync(DocumentVerification verification);

        void Delete(DocumentVerification verification);
    }
}
