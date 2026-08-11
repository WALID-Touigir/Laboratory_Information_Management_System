using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Security;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Domain.Entities.Operational
{
    public class SampleRequest : AuditableEntity
    {
        // Identity

        public string RequestNumber { get; set; } = null!;

        // Request Information

        public DateTime RequestDate { get; set; }
        public DateTime? CompletionDate { get; set; }

        public enRequestPriority Priority { get; set; }

        public enRequestStatus Status { get; set; }

        public string? Notes { get; set; }

        // Reception

        public DateTime? ReceptionDate { get; set; }

        public string? ReceptionObservation { get; set; }

        public string? RejectionReason { get; set; }

        // Foreign Keys

        public int RequesterId { get; set; }

        public int ProductId { get; set; }

        public int ProductPhaseId { get; set; }

        public int AnalysisTypeId { get; set; }

        public int? LaboratoryId { get; set; }

        public int? CollectionPointId { get; set; }

        // Navigation Properties

        public User Requester { get; set; } = null!;

        public Product Product { get; set; } = null!;

        public ProductPhase ProductPhase { get; set; } = null!;

        public AnalysisType AnalysisType { get; set; } = null!;

        public Laboratory? Laboratory { get; set; }

        public CollectionPoint? CollectionPoint { get; set; }

        public ICollection<AnalysisResult> AnalysisResults { get; set; } = new List<AnalysisResult>();

        public static Result<SampleRequest> Create(int requesterId,int productId,int productPhaseId,int analysisTypeId,int collectionPointId,enRequestPriority priority,string? notes)
        {
            if (productId <= 0 || collectionPointId <= 0 || productPhaseId <= 0 || analysisTypeId <= 0)
                return Result<SampleRequest>.Failure("Invalid product.",Result.FailedReasonEnum.BusinnessLogic);

            
            var sampleRequest = new SampleRequest
            {
                RequestNumber = GenerateRequestNumber(),

                RequestDate = DateTime.UtcNow,

                RequesterId = requesterId,

                ProductId = productId,

                ProductPhaseId = productPhaseId,

                AnalysisTypeId = analysisTypeId,

                CollectionPointId = collectionPointId,

                Priority = priority,

                Notes = notes,

                Status = enRequestStatus.PendingReception
            };

            return Result<SampleRequest>.Success(sampleRequest);
        }

        public Result Update(int productId,int productPhaseId,int analysisTypeId,int collectionPointId,enRequestPriority priority,string? notes)
        {
            if (Status != enRequestStatus.PendingReception)
            {
                return Result.Failure("Only requests in Pending Reception can be updated.",Result.FailedReasonEnum.BusinnessLogic);
            }

            ProductId = productId;
            ProductPhaseId = productPhaseId;
            AnalysisTypeId = analysisTypeId;
            CollectionPointId = collectionPointId;

            Priority = priority;
            Notes = notes;

            return Result.Success();
        }

        public Result Delete()
        {
            if (Status != enRequestStatus.PendingReception)
            {
                return Result.Failure("Only requests in Pending Reception can be deleted.",Result.FailedReasonEnum.BusinnessLogic);
            }

            return Result.Success();
        }

        private static string GenerateRequestNumber()
        {
            return $"REQ-{DateTime.UtcNow:yyyy}-{Guid.NewGuid().ToString("N")[..6].ToUpper()}";
        }

        public Result ReceiveSample(string? observation, int laboratoryId)
        {
            if (Status != enRequestStatus.PendingReception)
            {
                return Result.Failure("The Request Already Start Processing.", Result.FailedReasonEnum.BusinnessLogic);
            }

            if (string.IsNullOrEmpty(RequestNumber))
            {
                return Result.Failure("Invalid Request Number.", Result.FailedReasonEnum.BusinnessLogic);
            }

            Status = enRequestStatus.Received;
            ReceptionObservation = observation;
            ReceptionDate = DateTime.UtcNow;
            LaboratoryId = laboratoryId;


            return Result.Success();
        }

        public Result RejectSample(string? observation, int laboratoryId)
        {
            if (Status != enRequestStatus.PendingReception)
            {
                return Result.Failure("The Request Already Start Processing.", Result.FailedReasonEnum.BusinnessLogic);
            }

            if (string.IsNullOrEmpty(RequestNumber))
            {
                return Result.Failure("Invalid Request Number.", Result.FailedReasonEnum.BusinnessLogic);
            }

            Status = enRequestStatus.Rejected;
            RejectionReason = observation;
            CompletionDate = DateTime.UtcNow;
            LaboratoryId = laboratoryId;





            return Result.Success();
        }






    }
}
