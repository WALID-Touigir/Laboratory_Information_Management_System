using LIMS_Application.Common.Interfaces;
using LIMS_Application.Products.Interfaces;
using LIMS_Application.Users.DTOs;
using LIMS_Application.Users.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Security;

namespace LIMS_Application.Users
{
    public class UserService : IUserService
    {

        private readonly IUserRepository _repository;
        private readonly IDatabaseContext _dbContext;
        private readonly IPasswordHasher _passwordHasher;
        private readonly ICurrentUserService _currentUser;

        public UserService(IUserRepository repository, IDatabaseContext databaseContext, IPasswordHasher passwordHasher, ICurrentUserService currentUserService)
        {
            _repository = repository;
            _dbContext = databaseContext;
            _passwordHasher = passwordHasher;
            _currentUser = currentUserService;
        }

        public async Task<Result<List<UserDto>>> GetAll()
        {
            var users = await _repository.GetAll();
            return Result<List<UserDto>>.Success(users);
        }


        public async Task<Result<UserDto>> GetByPublicIdAsync(string publicID)
        {

            var user = await _repository.GetByPublicIdAsync(publicID);

            if (user == null)
                return Result<UserDto>.Failure("No User Exist with this Id.", Result.FailedReasonEnum.NotFound);

            return Result<UserDto>.Success(ConvertingFromUserToUserDto(user));
        }

        public async Task<Result<UserDto>> Create(CreateUserDto user)
        {
            // verifying whether this email exists or no 

            if (await _repository.ExistsByEmailAsync(user.Email))
                return Result<UserDto>.Failure("This Email Already Exists.", Result.FailedReasonEnum.BusinnessLogic);

            var passwordHashed = _passwordHasher.Hash(user.Password);

            var userResult = User.Create(user.FullName, user.LaboratoryId, user.Email, passwordHashed, user.IsActive, user.Role, user.Title, user.Department);

            if (userResult.IsFailure)
                return Result<UserDto>.Failure(userResult.Error!, userResult.Reason);

            await _repository.AddAsync(userResult.Value!);

            var savingResult = await _dbContext.SaveChangesAsync();

            if (savingResult.IsFailure)
                return Result<UserDto>.Failure(savingResult.Error!, savingResult.Reason);


            return Result<UserDto>.Success(ConvertingFromUserToUserDto(userResult.Value!));

        }
        private UserDto ConvertingFromUserToUserDto(User User)
        {
            return new UserDto
            {
                PublicId = User.PublicId,
                FullName = User.FullName,
                LaboratoryId = User.LaboratoryId,
                Email = User.Email,
                Role = User.Role,
                IsActive = User.IsActive,
                Title = User.Title,
                Department = User.Department
            };
        }


        public async Task<Result<UserDto>> Update(UpdateUserDto user)
        {

            var updateduser = await _repository.GetByPublicIdAsync(user.PublicId);

            if (updateduser == null)
                return Result<UserDto>.Failure("No User Exist with this Id.", Result.FailedReasonEnum.NotFound);

            var passwordHashed = _passwordHasher.Hash(user.Password);
            var updateResult = updateduser.Update(user.FullName, user.LaboratoryId, user.Email, passwordHashed, user.IsActive, user.Role, user.Title, user.Department);

            if (updateResult.IsFailure)
                return Result<UserDto>.Failure(updateResult.Error!, updateResult.Reason);

            _repository.Update(updateResult.Value!);

            var savingResult = await _dbContext.SaveChangesAsync();

            if (savingResult.IsFailure)
                return Result<UserDto>.Failure(savingResult.Error!, savingResult.Reason);


            return Result<UserDto>.Success(ConvertingFromUserToUserDto(updateResult.Value!));
        }

        public async Task<Result> Delete(string publicId)
        {
            var user = await _repository.GetByPublicIdAsync(publicId);
            if (user == null)
                return Result.Failure("No User Exist with this Id.", Result.FailedReasonEnum.NotFound);

            var result = user.Delete();

            if (result.IsFailure)
                return Result.Failure(result.Error!, result.Reason);

            _repository.Delete(user);

            var savingResult = await _dbContext.SaveChangesAsync();

            if (savingResult.IsFailure)
                return Result.Failure(savingResult.Error!, savingResult.Reason);

            return Result.Success();
        }

        public async Task<Result<UserDto>> UpdateProfileAsync(UpdateProfileRequest request)
        {

            var currentUser = await _currentUser.GetCurrentUserAsync();


            if (currentUser == null)
                return Result<UserDto>.Failure("No User Exist with this Id.", Result.FailedReasonEnum.NotFound);

            if ((currentUser.Email != request.Email) && !string.IsNullOrEmpty(request.Email))
            {
                Result result = currentUser.ChangeEmail(request.Email);
                if (result.IsFailure)
                    return Result<UserDto>.Failure(result.Error!, result.Reason);
            }

            if (currentUser.FullName != request.FullName && !string.IsNullOrEmpty(request.FullName))
            {
                var result = currentUser.Rename(request.FullName);
                if (result.IsFailure)
                    return Result<UserDto>.Failure(result.Error!, result.Reason);
                
            }
            
            if (currentUser.Department != request.Department && !string.IsNullOrEmpty(request.Department))
            {
                var result = currentUser.ChangeDepartment(request.Department);
                if (result.IsFailure)
                    return Result<UserDto>.Failure(result.Error!, result.Reason);

            }

            _repository.Update(currentUser);

            var savingResult = await _dbContext.SaveChangesAsync();

            if (savingResult.IsFailure)
                return Result<UserDto>.Failure(savingResult.Error!, savingResult.Reason);


            return Result<UserDto>.Success(ConvertingFromUserToUserDto(currentUser));
        }
    }
}