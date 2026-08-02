using LIMS_API.Controllers.Admin.DTOs;
using LIMS_API.Controllers.Authentication;
using LIMS_API.Controllers.Authentication.DTO;
using LIMS_API.Controllers.Laboratory.DTOs;
using LIMS_API.Controllers.Requester.Requester_DTOs;
using LIMS_API.Controllers.Requester_DTOs;
using LIMS_Application.Authentication.DTOs;
using LIMS_Application.Users.DTOs;
using static LIMS_API.Enums.SampleRequestEnums;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_API.Infrastructure;

public static class MockDatabase
{
    public static readonly List<LaboratoryDto> Laboratories = new()
{
    new LaboratoryDto
    {
        Id = 1,
        Name = "Microbiology Laboratory",
        Code = "MICRO",
        Description = "Performs microbiological analysis of raw materials and finished products.",
        IsActive = true
    },
    new LaboratoryDto
    {
        Id = 2,
        Name = "Chemistry Laboratory",
        Code = "CHEM",
        Description = "Conducts chemical composition and quality analysis.",
        IsActive = true
    },
    new LaboratoryDto
    {
        Id = 3,
        Name = "Physical Testing Laboratory",
        Code = "PHYS",
        Description = "Responsible for physical property testing and measurements.",
        IsActive = true
    },
    new LaboratoryDto
    {
        Id = 4,
        Name = "Quality Control Laboratory",
        Code = "QC",
        Description = "Ensures compliance with quality standards before product release.",
        IsActive = true
    },
    new LaboratoryDto
    {
        Id = 5,
        Name = "Research and Development Laboratory",
        Code = "RND",
        Description = "Develops and validates new analytical methods.",
        IsActive = true
    },
    new LaboratoryDto
    {
        Id = 6,
        Name = "Environmental Laboratory",
        Code = "ENV",
        Description = "Monitors environmental samples including water and air quality.",
        IsActive = false
    }
};

    public static List<ReceiveSampleTableItemDto> ReceiveSamples = new()
{
    new()
    {
        RequestId = "REQ-2026-0004",
        ProductName = "Whole Milk",
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeName = "Microbiology",
        Priority = RequestPriority.High,
        RequestDate = DateTime.UtcNow.AddHours(-5),
        Status = RequestStatus.PendingReception
    },

    new()
    {
        RequestId = "REQ-2026-0005",
        ProductName = "Whole Milk",
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeName = "Heavy Metals",
        Priority = RequestPriority.Normal,
        RequestDate = DateTime.UtcNow.AddHours(-8),
        Status = RequestStatus.PendingReception
    },

    new()
    {
        RequestId = "REQ-2026-0006",
        ProductName = "Amoxicillin API",
        ProductPhaseName = "Processing",
        AnalysisTypeName = "Heavy Metals",
        Priority = RequestPriority.High,
        RequestDate = DateTime.UtcNow.AddDays(-1),
        Status = RequestStatus.PendingReception
    },

    new()
    {
        RequestId = "REQ-2026-0007",
        ProductName = "Whole Milk",
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeName = "Microbiology",
        Priority = RequestPriority.Normal,
        RequestDate = DateTime.UtcNow.AddDays(-1).AddHours(-3),
        Status = RequestStatus.PendingReception
    },

    new()
    {
        RequestId = "REQ-2026-0008",
        ProductName = "Amoxicillin API",
        ProductPhaseName = "Processing",
        AnalysisTypeName = "Heavy Metals",
        Priority = RequestPriority.High,
        RequestDate = DateTime.UtcNow.AddDays(-2),
        Status = RequestStatus.PendingReception
    },

    new()
    {
        RequestId = "REQ-2026-0009",
        ProductName = "Whole Milk",
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeName = "Heavy Metals",
        Priority = RequestPriority.Normal,
        RequestDate = DateTime.UtcNow.AddDays(-2).AddHours(-4),
        Status = RequestStatus.PendingReception
    },

    new()
    {
        RequestId = "REQ-2026-0010",
        ProductName = "Amoxicillin API",
        ProductPhaseName = "Processing",
        AnalysisTypeName = "Heavy Metals",
        Priority = RequestPriority.High,
        RequestDate = DateTime.UtcNow.AddDays(-3),
        Status = RequestStatus.PendingReception
    },

    new()
    {
        RequestId = "REQ-2026-0011",
        ProductName = "Whole Milk",
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeName = "Microbiology",
        Priority = RequestPriority.High,
        RequestDate = DateTime.UtcNow.AddDays(-4),
        Status = RequestStatus.PendingReception
    }
};
    public static ReportSummaryDto ReportSummary = new()
    {
        TotalReports = 128,
        CompletedReports = 118,
        PendingReports = 6,
        RejectedReports = 4,
        AverageTurnaroundHours = 22.6,
        LastUpdated = DateTime.UtcNow
    };

    public static List<ReportChartPointDto> ReportCharts = new()
{
    new()
    {
        Label = "Jan",
        TotalReports = 18,
        CompletedReports = 17,
        RejectedReports = 1
    },

    new()
    {
        Label = "Feb",
        TotalReports = 22,
        CompletedReports = 20,
        RejectedReports = 2
    },

    new()
    {
        Label = "Mar",
        TotalReports = 25,
        CompletedReports = 24,
        RejectedReports = 1
    },

    new()
    {
        Label = "Apr",
        TotalReports = 17,
        CompletedReports = 16,
        RejectedReports = 1
    },

    new()
    {
        Label = "May",
        TotalReports = 26,
        CompletedReports = 24,
        RejectedReports = 2
    },

    new()
    {
        Label = "Jun",
        TotalReports = 20,
        CompletedReports = 17,
        RejectedReports = 3
    }
};


    public static List<ReportTableItemDto> Reports = new()
{
    new()
    {
        Id = "REQ-2026-0001",
        ReportNumber = "REP-2026-0001",
        ProductName = "Whole Milk",
        AnalysisTypeName = "Microbiology",
        LaboratoryName = "Central Laboratory",
        Priority = RequestPriority.High,
        Status = RequestStatus.Completed,
        RequestDate = DateTime.UtcNow.AddDays(-5),
        CompletionDate = DateTime.UtcNow.AddDays(-4)
    },

    new()
    {
        Id = "REQ-2026-0002",
        ReportNumber = "REP-2026-0002",
        ProductName = "Amoxicillin API",
        AnalysisTypeName = "Heavy Metals",
        LaboratoryName = "Chemistry Laboratory",
        Priority = RequestPriority.Normal,
        Status = RequestStatus.Completed,
        RequestDate = DateTime.UtcNow.AddDays(-3),
        CompletionDate = DateTime.UtcNow.AddDays(-2)
    },

    new()
    {
        Id = "REQ-2026-0003",
        ReportNumber = "REP-2026-0003",
        ProductName = "Whole Milk",
        AnalysisTypeName = "Microbiology",
        LaboratoryName = "Microbiology Laboratory",
        Priority = RequestPriority.Low,
        Status = RequestStatus.PendingReception,
        RequestDate = DateTime.UtcNow.AddDays(-1),
        CompletionDate = DateTime.UtcNow
    }
};


    public static List<ReportDetailsDto> ReportDetails = new()
{
    new()
    {
        Id = "REQ-2026-0001",
        ReportNumber = "REP-2026-0001",

        ProductName = "Whole Milk",
        ProductPhaseName = "Reception",

        AnalysisTypeName = "Microbiology",

        LaboratoryName = "Central Laboratory",

        RequestDate = DateTime.UtcNow.AddDays(-5),

        CompletionDate = DateTime.UtcNow.AddDays(-4),

        Priority = RequestPriority.High,

        Status = RequestStatus.Completed,

        RequesterName = "Administrator TG",

        ResultsSummary = "All tested parameters comply with specifications.",

        Parameters = new()
        {
            new()
            {
                ParameterName="Aerobic Plate Count",
                Result="120 CFU/ml",
                ReferenceRange="< 500 CFU/ml",
                Status="Within Range"
            },

            new()
            {
                ParameterName="Coliforms",
                Result="Absent",
                ReferenceRange="Absent",
                Status="Within Range"
            },

            new()
            {
                ParameterName="Salmonella",
                Result="Absent",
                ReferenceRange="Absent",
                Status="Within Range"
            }
        }
    }
};

    public static List<RefreshTokens> RefreshTokenTable = new();
    public static List<UserCredentails> UsersCredentails = new()
    {
        new UserCredentails
                {
                    Id = "1",
                    FullName = "Administrator TG",
                    Email = "admin@lims.com",
                    Password = "123456",
                    IsActive = true
                }
    };
    public static List<UserDto> Users = new()
    {
        new UserDto
                {
                    PublicId = "1",
                    FullName = "Administrator TG",
                    Email = "admin@lims.com",
                    Role = enUserRole.Administrator,
                    Title = "Expert Manager",
                    Department = "Quality Assurance",
                    IsActive = true
                }

    };

    public static List<contollerProductDto> Products = new()
    {
        new()
        {
            Id = 1,
            Name = "Whole Milk",
            Code = "WM-MILK",
            Category = "Dairy Products",
            Description = "Milk",
            CreatedAt = DateTime.UtcNow.ToString("yyyy-MM-dd")
        },

        new()
        {
            Id = 2,
            Name = "Amoxicillin API",
            Code = "AMX-API",
            Category = "Pharmaceutical",
            Description = "API",
            CreatedAt = DateTime.UtcNow.ToString("yyyy-MM-dd")
        }
    };

    public static List<ProductPhaseDto> Phases = new()
    {
        new()
        {
            Id = 1,
            ProductId = 1,
            Name = "Raw Material Inspection",
            Code = "RAW",
            Description = "",
            AnalysisTypeIds = {1,2}
        },

        new()
        {
            Id = 2,
            ProductId = 2,
            Name = "Processing",
            Code = "PROC",
            Description = "",
            AnalysisTypeIds = {2}
        }
    };

    public static List<AnalysisTypeDto> AnalysisTypes = new()
    {
        new()
        {
            Id = 1,
            Name = "Microbiology",
            Methodology = "Plate Count",
            Description = "",
            Unit = "cfu/g",
            Target = "Complies",
            PhaseIds = {1},
            CreatedAt = DateTime.UtcNow
        },

        new()
        {
            Id = 2,
            Name = "Heavy Metals",
            Methodology = "ICP-MS",
            Description = "",
            Unit = "ppm",
            Target = "Complies",
            PhaseIds = {1,2},
            CreatedAt = DateTime.UtcNow
        }
    };

    public static List<CollectionPointDto> CollectionPoints = new()
    {
        new()
        {
            Id = 1,
            Name = "Milk Reception Dock",
            IsActive = true
        },

        new()
        {
            Id = 2,
            Name = "Packaging Line",
            IsActive = true
        }
    };

    public static List<SampleRequestDto> SampleRequests = new()
{
    new()
    {
        Id = "REQ-2026-0001",
        ProductId = 1,
        ProductName = "Whole Milk",
        ProductPhaseId = 1,
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeId = 1,
        AnalysisTypeName = "Microbiology",
        CollectionPointId = 1,
        CollectionPointName = "Milk Reception Dock",
        Priority = RequestPriority.High,
        Status = RequestStatus.PendingReception,
        RequestDate = DateTime.UtcNow.AddHours(-5),
        Notes = "Urgent quality verification.",
        RequesterId = "requester-1"
    },

    new()
    {
        Id = "REQ-2026-0002",
        ProductId = 1,
        ProductName = "Whole Milk",
        ProductPhaseId = 1,
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeId = 2,
        AnalysisTypeName = "Heavy Metals",
        CollectionPointId = 1,
        CollectionPointName = "Milk Reception Dock",
        Priority = RequestPriority.Normal,
        Status = RequestStatus.PendingReception,
        RequestDate = DateTime.UtcNow.AddHours(-4),
        Notes = "Routine inspection.",
        RequesterId = "requester-2"
    },

    new()
    {
        Id = "REQ-2026-0003",
        ProductId = 2,
        ProductName = "Amoxicillin API",
        ProductPhaseId = 2,
        ProductPhaseName = "Processing",
        AnalysisTypeId = 2,
        AnalysisTypeName = "Heavy Metals",
        CollectionPointId = 2,
        CollectionPointName = "Packaging Line",
        Priority = RequestPriority.High,
        Status = RequestStatus.Received,
        RequestDate = DateTime.UtcNow.AddDays(-1),
        Notes = "Incoming production batch.",
        RequesterId = "requester-3"
    },

    new()
    {
        Id = "REQ-2026-0004",
        ProductId = 2,
        ProductName = "Amoxicillin API",
        ProductPhaseId = 2,
        ProductPhaseName = "Processing",
        AnalysisTypeId = 2,
        AnalysisTypeName = "Heavy Metals",
        CollectionPointId = 2,
        CollectionPointName = "Packaging Line",
        Priority = RequestPriority.Low,
        Status = RequestStatus.Rejected,
        RequestDate = DateTime.UtcNow.AddDays(-2),
        Notes = "Damaged container.",
        RequesterId = "requester-4"
    },

    new()
    {
        Id = "REQ-2026-0005",
        ProductId = 1,
        ProductName = "Whole Milk",
        ProductPhaseId = 1,
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeId = 1,
        AnalysisTypeName = "Microbiology",
        CollectionPointId = 1,
        CollectionPointName = "Milk Reception Dock",
        Priority = RequestPriority.High,
        Status = RequestStatus.InProgress,
        RequestDate = DateTime.UtcNow.AddHours(-10),
        Notes = "Priority customer request.",
        RequesterId = "requester-5"
    },

    new()
    {
        Id = "REQ-2026-0006",
        ProductId = 1,
        ProductName = "Whole Milk",
        ProductPhaseId = 1,
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeId = 1,
        AnalysisTypeName = "Microbiology",
        CollectionPointId = 1,
        CollectionPointName = "Milk Reception Dock",
        Priority = RequestPriority.Normal,
        Status = RequestStatus.Completed,
        RequestDate = DateTime.UtcNow.AddDays(-3),
        Notes = "Monthly monitoring.",
        RequesterId = "requester-6"
    }
};

    public static List<SampleActionDTO> SamplesRequest = new()
{
    // Matches REQ-2026-0003
    new()
    {
        Id = "REQ-2026-0003",
        ProductId = 2,
        ProductName = "Amoxicillin API",
        ProductPhaseId = 2,
        ProductPhaseName = "Processing",
        AnalysisTypeId = 2,
        AnalysisTypeName = "Heavy Metals",
        CollectionPointId = 2,
        CollectionPointName = "Packaging Line",
        Priority = RequestPriority.High,
        Status = RequestStatus.Received,
        RequestDate = DateTime.UtcNow.AddDays(-1),
        Notes = "Incoming production batch.",
        RequesterId = "requester-3",

        LaboratoryId = 1,
        ReceptionDate = DateTime.UtcNow.AddHours(-20),
        ReceptionObservation = "Sample received in good condition. Labels verified.",
        RejectionReason = null,
        UpdatedAt = DateTime.UtcNow.AddHours(-20),
        UpdatedBy = "1"
    },

    // Matches REQ-2026-0004
    new()
    {
        Id = "REQ-2026-0004",
        ProductId = 2,
        ProductName = "Amoxicillin API",
        ProductPhaseId = 2,
        ProductPhaseName = "Processing",
        AnalysisTypeId = 2,
        AnalysisTypeName = "Heavy Metals",
        CollectionPointId = 2,
        CollectionPointName = "Packaging Line",
        Priority = RequestPriority.Low,
        Status = RequestStatus.Rejected,
        RequestDate = DateTime.UtcNow.AddDays(-2),
        Notes = "Damaged container.",
        RequesterId = "requester-4",

        LaboratoryId = 1,
        ReceptionDate = DateTime.UtcNow.AddDays(-2).AddMinutes(18),
        ReceptionObservation = null,
        RejectionReason = "Container seal was broken upon reception.",
        UpdatedAt = DateTime.UtcNow.AddDays(-2).AddMinutes(18),
        UpdatedBy = "1"
    },

    // Matches REQ-2026-0005
    new()
    {
        Id = "REQ-2026-0005",
        ProductId = 1,
        ProductName = "Whole Milk",
        ProductPhaseId = 1,
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeId = 1,
        AnalysisTypeName = "Microbiology",
        CollectionPointId = 1,
        CollectionPointName = "Milk Reception Dock",
        Priority = RequestPriority.High,
        Status = RequestStatus.InProgress,
        RequestDate = DateTime.UtcNow.AddHours(-10),
        Notes = "Priority customer request.",
        RequesterId = "requester-5",

        LaboratoryId = 1,
        ReceptionDate = DateTime.UtcNow.AddHours(-9),
        ReceptionObservation = "Sample accepted and assigned to Microbiology Laboratory.",
        RejectionReason = null,
        UpdatedAt = DateTime.UtcNow.AddHours(-8),
        UpdatedBy = "1"
    },

    // Matches REQ-2026-0006
    new()
    {
        Id = "REQ-2026-0006",
        ProductId = 1,
        ProductName = "Whole Milk",
        ProductPhaseId = 1,
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeId = 1,
        AnalysisTypeName = "Microbiology",
        CollectionPointId = 1,
        CollectionPointName = "Milk Reception Dock",
        Priority = RequestPriority.Normal,
        Status = RequestStatus.Completed,
        RequestDate = DateTime.UtcNow.AddDays(-3),
        Notes = "Monthly monitoring.",
        RequesterId = "requester-6",

        LaboratoryId = 1,
        ReceptionDate = DateTime.UtcNow.AddDays(-3).AddHours(2),
        ReceptionObservation = "Sample accepted without remarks.",
        RejectionReason = null,
        UpdatedAt = DateTime.UtcNow.AddDays(-2),
        UpdatedBy = "1"
    }
};


    public static LaboratorySummaryDto LaboratorySummary = new()
    {
        PendingReception = 8,
        InProgress = 12,
        CompletedToday = 5,
        HighPriority = 3
    };

    public static LaboratoryEnvironmentDto LaboratoryEnvironment = new()
    {
        Temperature = 22.4m,
        TemperatureMin = 21.0m,
        TemperatureMax = 23.5m,

        Humidity = 44.2m,
        HumidityMin = 40.0m,
        HumidityMax = 50.0m
    };

    public static IEnumerable<LaboratoryWorkQueueItemDto> LaboratoryWorkQueue = new List<LaboratoryWorkQueueItemDto>
{
    new()
    {
        RequestId = "REQ-2026-0001",
        ProductName = "Whole Milk",
        ProductPhase = "Raw Material Inspection",
        AnalysisType = "Microbiology",
        Priority = RequestPriority.High,
        Status = RequestStatus.PendingReception
    },

    new()
    {
        RequestId = "REQ-2026-0002",
        ProductName = "Whole Milk",
        ProductPhase = "Processing",
        AnalysisType = "Physico-Chemical",
        Priority = RequestPriority.Normal,
        Status = RequestStatus.InProgress
    },

    new()
    {
        RequestId = "REQ-2026-0003",
        ProductName = "Cheese",
        ProductPhase = "Final Product",
        AnalysisType = "Microbiology",
        Priority = RequestPriority.High,
        Status = RequestStatus.PendingReception
    },

    new()
    {
        RequestId = "REQ-2026-0004",
        ProductName = "Butter",
        ProductPhase = "Packaging",
        AnalysisType = "Moisture Content",
        Priority = RequestPriority.Low,
        Status = RequestStatus.InProgress
    },

    new()
    {
        RequestId = "REQ-2026-0005",
        ProductName = "Yogurt",
        ProductPhase = "Fermentation",
        AnalysisType = "pH Analysis",
        Priority = RequestPriority.Normal,
        Status = RequestStatus.Completed
    },

    new()
    {
        RequestId = "REQ-2026-0006",
        ProductName = "Cream",
        ProductPhase = "Reception",
        AnalysisType = "Fat Content",
        Priority = RequestPriority.High,
        Status = RequestStatus.InProgress
    },

    new()
    {
        RequestId = "REQ-2026-0007",
        ProductName = "Whole Milk",
        ProductPhase = "Packaging",
        AnalysisType = "Heavy Metals",
        Priority = RequestPriority.Normal,
        Status = RequestStatus.PendingReception
    },

    new()
    {
        RequestId = "REQ-2026-0008",
        ProductName = "Cheese",
        ProductPhase = "Ripening",
        AnalysisType = "Microbiology",
        Priority = RequestPriority.High,
        Status = RequestStatus.InProgress
    }
};

    public static List<AnalysisParameterDto> AnalysisParameters = new()
{
    // Microbiology (AnalysisTypeId = 1)

    new()
    {
        Id = 1,
        AnalysisTypeId = 1,
        Name = "Aerobic Plate Count",
        Unit = "CFU/ml",
        MinimumValue = 0,
        MaximumValue = 500
    },

    new()
    {
        Id = 2,
        AnalysisTypeId = 1,
        Name = "Coliforms",
        Unit = "CFU/ml",
        MinimumValue = 0,
        MaximumValue = 10
    },

    new()
    {
        Id = 3,
        AnalysisTypeId = 1,
        Name = "Salmonella",
        Unit = "Presence",
        MinimumValue = 0,
        MaximumValue = 0
    },

    // Heavy Metals (AnalysisTypeId = 2)

    new()
    {
        Id = 4,
        AnalysisTypeId = 2,
        Name = "Lead",
        Unit = "ppm",
        MinimumValue = 0,
        MaximumValue = 0.10m
    },

    new()
    {
        Id = 5,
        AnalysisTypeId = 2,
        Name = "Mercury",
        Unit = "ppm",
        MinimumValue = 0,
        MaximumValue = 0.05m
    },

    new()
    {
        Id = 6,
        AnalysisTypeId = 2,
        Name = "Cadmium",
        Unit = "ppm",
        MinimumValue = 0,
        MaximumValue = 0.02m
    }
};

    public static List<SampleActionDTO> SampleActions = new()
{
    // ============================
    // REQ-2026-0003
    // Received - Waiting for analyst
    // ============================
    new()
    {
        Id = "REQ-2026-0003",
        ProductId = 2,
        ProductName = "Amoxicillin API",
        ProductPhaseId = 2,
        ProductPhaseName = "Processing",
        AnalysisTypeId = 2,
        AnalysisTypeName = "Heavy Metals",
        CollectionPointId = 2,
        CollectionPointName = "Packaging Line",
        Priority = RequestPriority.High,
        Status = RequestStatus.Received,
        RequestDate = DateTime.UtcNow.AddDays(-1),
        Notes = "Incoming production batch.",
        RequesterId = "requester-3",

        LaboratoryId = 1,
        ReceptionDate = DateTime.UtcNow.AddHours(-20),
        ReceptionObservation = "Sample received in good condition.",
        RejectionReason = null,
        UpdatedAt = DateTime.UtcNow.AddHours(-20),
        UpdatedBy = "1"
    },

    // ============================
    // REQ-2026-0004
    // Rejected during reception
    // ============================
    new()
    {
        Id = "REQ-2026-0004",
        ProductId = 2,
        ProductName = "Amoxicillin API",
        ProductPhaseId = 2,
        ProductPhaseName = "Processing",
        AnalysisTypeId = 2,
        AnalysisTypeName = "Heavy Metals",
        CollectionPointId = 2,
        CollectionPointName = "Packaging Line",
        Priority = RequestPriority.Low,
        Status = RequestStatus.Rejected,
        RequestDate = DateTime.UtcNow.AddDays(-2),
        Notes = "Damaged container.",
        RequesterId = "requester-4",

        LaboratoryId = 1,
        ReceptionDate = DateTime.UtcNow.AddDays(-2).AddMinutes(15),
        ReceptionObservation = null,
        RejectionReason = "Container seal broken during reception.",
        UpdatedAt = DateTime.UtcNow.AddDays(-2).AddMinutes(15),
        UpdatedBy = "1"
    },

    // ============================
    // REQ-2026-0005
    // Analyst currently entering results
    // ============================
    new()
    {
        Id = "REQ-2026-0005",
        ProductId = 1,
        ProductName = "Whole Milk",
        ProductPhaseId = 1,
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeId = 1,
        AnalysisTypeName = "Microbiology",
        CollectionPointId = 1,
        CollectionPointName = "Milk Reception Dock",
        Priority = RequestPriority.High,
        Status = RequestStatus.InProgress,
        RequestDate = DateTime.UtcNow.AddHours(-10),
        Notes = "Priority customer request.",
        RequesterId = "requester-5",

        LaboratoryId = 1,
        ReceptionDate = DateTime.UtcNow.AddHours(-9),
        ReceptionObservation = "Transferred to Microbiology Laboratory.",
        RejectionReason = null,
        UpdatedAt = DateTime.UtcNow.AddHours(-3),
        UpdatedBy = "1"
    },

    // ============================
    // REQ-2026-0006
    // Completed successfully
    // ============================
    new()
    {
        Id = "REQ-2026-0006",
        ProductId = 1,
        ProductName = "Whole Milk",
        ProductPhaseId = 1,
        ProductPhaseName = "Raw Material Inspection",
        AnalysisTypeId = 1,
        AnalysisTypeName = "Microbiology",
        CollectionPointId = 1,
        CollectionPointName = "Milk Reception Dock",
        Priority = RequestPriority.Normal,
        Status = RequestStatus.Completed,
        RequestDate = DateTime.UtcNow.AddDays(-3),
        Notes = "Monthly monitoring.",
        RequesterId = "requester-6",

        LaboratoryId = 1,
        ReceptionDate = DateTime.UtcNow.AddDays(-3).AddHours(2),
        ReceptionObservation = "Sample accepted without remarks.",
        RejectionReason = null,
        UpdatedAt = DateTime.UtcNow.AddDays(-2),
        UpdatedBy = "1"
    }
};

    public static List<AnalysisResultDto> AnalysisResults = new()
{
    //
    // REQ-2026-0003 (Received)
    //

    new()
    {
        RequestId = "REQ-2026-0003",
        ParameterId = 4,
        ResultValue = 0.06m
    },

    new()
    {
        RequestId = "REQ-2026-0003",
        ParameterId = 5,
        ResultValue = null
    },

    new()
    {
        RequestId = "REQ-2026-0003",
        ParameterId = 6,
        ResultValue = null
    },

    //
    // REQ-2026-0005 (In Progress)
    //

    new()
    {
        RequestId = "REQ-2026-0005",
        ParameterId = 1,
        ResultValue = 220
    },

    new()
    {
        RequestId = "REQ-2026-0005",
        ParameterId = 2,
        ResultValue = 4
    },

    new()
    {
        RequestId = "REQ-2026-0005",
        ParameterId = 3,
        ResultValue = null
    },

    //
    // REQ-2026-0006 (Completed)
    //

    new()
    {
        RequestId = "REQ-2026-0006",
        ParameterId = 1,
        ResultValue = 180
    },

    new()
    {
        RequestId = "REQ-2026-0006",
        ParameterId = 2,
        ResultValue = 2
    },

    new()
    {
        RequestId = "REQ-2026-0006",
        ParameterId = 3,
        ResultValue = 0
    }
};








}