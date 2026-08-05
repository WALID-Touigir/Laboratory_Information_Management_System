using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Equipments.DTOs;

namespace LIMS_Application.Equipments
{
    internal interface IEquipmentService
    {
        Task<IEnumerable<EquipmentDto>> GetAllAsync();

        Task<EquipmentDto?> GetByIdAsync(int id);

        Task<EquipmentDto> CreateAsync(CreateEquipmentRequest request);

        Task<EquipmentDto?> UpdateAsync(int id, UpdateEquipmentRequest request);

        Task<bool> DeleteAsync(int id);
    }
}
