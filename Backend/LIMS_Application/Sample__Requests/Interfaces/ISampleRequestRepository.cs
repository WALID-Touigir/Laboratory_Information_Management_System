using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.ReceiveSamples.DTOs;
using LIMS_Domain.Entities.Operational;

namespace LIMS_Application.Sample__Requests.Interfaces
{
    public interface ISampleRequestRepository
    {
        Task<List<SampleRequest>> GetAllByRequesterIdAsync(int requesterId);
        Task<List<SampleRequest>> GetAllRequestsAsync();

        Task<SampleRequest?> GetByRequestNumberAsync(string requestNumber);

        Task AddAsync(SampleRequest sampleRequest);

        void Update(SampleRequest sampleRequest);

        void Delete(SampleRequest sampleRequest);
        Task<ReceiveSamplesResponseDto> GetReceiveSamplesAsync(int page,int pageSize, string? search, int? productId);
    }
}
