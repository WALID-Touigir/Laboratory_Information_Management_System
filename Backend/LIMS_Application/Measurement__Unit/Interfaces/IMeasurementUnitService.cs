using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Measurement__Unit.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.Measurement__Unit.Interfaces
{
    public interface IMeasurementUnitService
    {
        Task<Result<List<MeasurementUnitDto>>> GetAll();

        Task<Result<MeasurementUnitDto>> GetById(int id);

        Task<Result<MeasurementUnitDto>> Create(CreateMeasurementUnitRequest request);

        Task<Result<MeasurementUnitDto>> Update(int id, UpdateMeasurementUnitRequest request);

        Task<Result> Delete(int id);

    }
}
