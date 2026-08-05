using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Collection__Point.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.Collection__Point.Interfaces
{
    public interface ICollectionPointService
    {
        Task<Result<List<CollectionPointDto>>> GetAllAsync();

        Task<Result<CollectionPointDto>> GetByIdAsync(int id);

        Task<Result<CollectionPointDto>> CreateAsync(CreateCollectionPointRequest dto);

        Task<Result<CollectionPointDto>> UpdateAsync(int id, UpdateCollectionPointRequest dto);

        Task<Result> DeleteAsync(int id);
    }
}
