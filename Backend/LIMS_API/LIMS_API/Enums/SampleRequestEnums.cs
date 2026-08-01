    namespace LIMS_API.Enums
    {
        public class SampleRequestEnums
        {
            public enum RequestPriority
            {
                Low,
                Normal,
                High
            }

            public enum RequestStatus
            {
                PendingReception,
                Received,
                InProgress,
                Completed,
                Rejected
            }
        }
    }
