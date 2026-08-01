namespace LIMS_API.Controllers.Admin.DTOs
{
    public class MeasurementUnitDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Symbol { get; set; } = string.Empty;

        public string? Description { get; set; }
    }

    public class CreateMeasurementUnitRequest
    {
        public string Name { get; set; } = string.Empty;

        public string Symbol { get; set; } = string.Empty;

        public string? Description { get; set; }
    }

    public class UpdateMeasurementUnitRequest
    {
        public string Name { get; set; } = string.Empty;

        public string Symbol { get; set; } = string.Empty;

        public string? Description { get; set; }
    }
}