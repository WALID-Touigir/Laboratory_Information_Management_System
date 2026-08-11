using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Domain.Entities.Reporting
{
    public class DocumentVerification
    {
        public int Id { get; private set; }

        public Guid VerificationToken { get; private set; }

        public int SampleRequestId { get; private set; }

        public DateTime IssuedAt { get; private set; }

        public bool IsRevoked { get; private set; }

        private DocumentVerification()
        {
        }

        private DocumentVerification(Guid verificationToken,int sampleRequestId)
        {
            VerificationToken = verificationToken;
            SampleRequestId = sampleRequestId;
            IssuedAt = DateTime.UtcNow;
            IsRevoked = false;
        }

        public static DocumentVerification Create(int sampleRequestId)
        {
            if (sampleRequestId <= 0)
                throw new ArgumentException("Sample request ID must be greater than zero.");

            return new DocumentVerification(Guid.NewGuid(),sampleRequestId);
        }

        public void Revoke()
        {
            IsRevoked = true;
        }
    }
}
