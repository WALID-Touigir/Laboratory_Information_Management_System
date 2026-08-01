namespace LIMS_API.Controllers.Admin.DTOs
{
    public class EquipmentDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Model { get; set; }

        public bool IsActive { get; set; }
    }

    public class CreateEquipmentRequest
    {
        public string Name { get; set; } = string.Empty;
        public string? Model { get; set; }

        public bool IsActive { get; set; } = true;
    }

    public class UpdateEquipmentRequest : CreateEquipmentRequest
    {
    }
}