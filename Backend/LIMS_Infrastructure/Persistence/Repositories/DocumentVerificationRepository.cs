using LIMS_Application.Reports.Interfaces;
using LIMS_Domain.Entities.Reporting;
using Microsoft.EntityFrameworkCore;
using System.Data.Common;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class DocumentVerificationRepository : IDocumentVerificationRepository
    {
        private readonly ApplicationDbContext _context;

        public DocumentVerificationRepository(ApplicationDbContext context)
        {
            _context = context;
        }


        public async Task<DocumentVerification?> GetBySampleRequestIdAsync(int sampleRequestId)
        {
            var configuredConnectionString =_context.Database.GetConnectionString();

            return await _context.DocumentVerifications
                .AsNoTracking()
                .FirstOrDefaultAsync(x =>
                    x.SampleRequestId == sampleRequestId &&
                    !x.IsRevoked);
        }

        public async Task<DocumentVerification?> GetByTokenAsync(Guid verificationToken)
        {
            return await _context.DocumentVerifications
                .AsNoTracking()
                .FirstOrDefaultAsync(x =>
                    x.VerificationToken == verificationToken &&
                    !x.IsRevoked);
        }

        public async Task AddAsync(DocumentVerification verification)
        {
            await _context.DocumentVerifications.AddAsync(verification);
        }

        public void Delete(DocumentVerification verification)
        {
            _context.DocumentVerifications.Remove(verification);
        }
    }

}