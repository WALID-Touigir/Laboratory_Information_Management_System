
using LIMS_Application.Common.DTOs;
using LIMS_Application.Sample__Requests.DTOs;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_API.Controllers.Laboratory.DTOs
{
    public class SampleActionDTO : SampleRequestDto
    {
        public SampleActionDTO()
        {
        }

        public SampleActionDTO(SampleRequestDto sample)
        {
            Id = sample.Id;

            ProductId = sample.ProductId;
            ProductName = sample.ProductName;

            ProductPhaseId = sample.ProductPhaseId;
            ProductPhaseName = sample.ProductPhaseName;

            AnalysisTypeId = sample.AnalysisTypeId;
            AnalysisTypeName = sample.AnalysisTypeName;

            CollectionPointId = sample.CollectionPointId;
            CollectionPointName = sample.CollectionPointName;

            Priority = sample.Priority;
            Status = sample.Status;
            RequestDate = sample.RequestDate;
            Notes = sample.Notes;
            RequesterId = sample.RequesterId;
        }

        public int LaboratoryId { get; set; }

        public DateTime? ReceptionDate { get; set; }

        public string? ReceptionObservation { get; set; }

        public string? RejectionReason { get; set; }

        public DateTime? UpdatedAt { get; set; }

        public string? UpdatedBy { get; set; }
    }

    public class ReceiveSamplesRequestDto
    {
        public int Page { get; set; } = 1;

        public int PageSize { get; set; } = 10;

        public string? Search { get; set; }

        public int? ProductId { get; set; }
    }


}
