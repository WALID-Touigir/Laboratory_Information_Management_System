namespace LIMS_Domain.Common;

public class Result
{
    protected Result(bool isSuccess, string? error, FailedReasonEnum reason)
    {
        IsSuccess = isSuccess;
        Error = error;
        Reason = reason;
    }

    public bool IsSuccess { get; }

    public bool IsFailure => !IsSuccess;

    public string? Error { get; }

    public static Result Success()
        => new(true, null, FailedReasonEnum.None);

    public static Result Success(string message)
        => new(true, message, FailedReasonEnum.None);

    public static Result Failure(string error, FailedReasonEnum reason)
        => new(false, error, reason);

    public enum FailedReasonEnum
    {
        None,
        Validation,
        UnAuthorized,
        DbRestriction,
        NotFound,
        BusinnessLogic,
        Forbidden
        
    }

    public FailedReasonEnum Reason;
}
