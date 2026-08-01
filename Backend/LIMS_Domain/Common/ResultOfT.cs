namespace LIMS_Domain.Common;

public class Result<T> : Result
{
    private Result(bool isSuccess, T? value, string? error, FailedReasonEnum reason)
        : base(isSuccess, error, reason)
    {
        Value = value;
    }

    public T? Value { get; }

    public static Result<T> Success(T value) => new(true, value, null, FailedReasonEnum.None);

    public static new Result<T> Failure(string error,FailedReasonEnum reason) => new(false, default, error, reason);
}