
using LIMS_Application.Sample__Requests.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.Sample__Request.Interfaces
{
    public interface ISampleRequestService
    {
        Task<Result<List<SampleRequestDto>>> GetAllAsync();

        Task<Result<List<SampleRequestDto>>> GetMyRequests();
        Task<Result<SampleRequestDto>> GetRequestByNumber(string requestNumber);

        Task<Result<SampleRequestDto>> CreateAsync(CreateSampleRequest request);

        Task<Result<SampleRequestDto>> UpdateAsync(string requestNumber,UpdateSampleRequest request);

        Task<Result> DeleteAsync(string requestNumber);
    }
}