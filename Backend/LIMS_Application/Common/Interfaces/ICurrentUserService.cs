namespace LIMS_Application.Common.Interfaces;

public interface ICurrentUserService
{
    string UserPublicId { get; }

    string? Email { get; }

    string? Role { get; }

    bool IsAuthenticated { get; }
}