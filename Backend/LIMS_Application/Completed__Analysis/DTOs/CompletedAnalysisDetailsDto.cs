using System;
using System.Collections.Generic;
using System.Text;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Completed__Analysis.DTOs
{

    public class CompletedAnalysisReportDetailsDto
    {
        // ============================================================
        // Identification
        // ============================================================

        public string RequestNumber { get; set; } = string.Empty;

        // ============================================================
        // Request information
        // ============================================================

        public string RequesterName { get; set; } = string.Empty;

        public enRequestPriority Priority { get; set; }

        public enRequestStatus Status { get; set; }

        public DateTime RequestDate { get; set; }


        // ============================================================
        // Sample / Analysis information
        // ============================================================

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhaseName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public string CollectionPointName { get; set; } = string.Empty;


        // ============================================================
        // Laboratory information
        // ============================================================

        public string LaboratoryName { get; set; } = string.Empty;

        public string AnalystName { get; set; } = string.Empty;


        // ============================================================
        // Processing information
        // ============================================================

        public DateTime? ReceptionDate { get; set; }

        public DateTime? CompletionDate { get; set; }

        public TimeSpan? ProcessingTime { get; set; }


        // ============================================================
        // Observations
        // ============================================================

        public string? LaboratoryObservation { get; set; }


        // ============================================================
        // Analysis results
        // ============================================================

        public List<AnalysisResultDetailsDto> Results { get; set; } = new();
    }


    public class AnalysisResultDetailsDto
    {
        public int ParameterId { get; set; }

        public string ParameterName { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public decimal? ResultValue { get; set; }

        public decimal MinimumValue { get; set; }

        public decimal MaximumValue { get; set; }

        public bool IsValid { get; set; }
    }

}
