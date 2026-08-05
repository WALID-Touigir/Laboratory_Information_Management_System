using System.Xml.Linq;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Products.DTOs;
using LIMS_Application.Products.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;
using static LIMS_Domain.Common.Result;

namespace LIMS_Application.Products;

public class ProductService : IProductService
{
    private readonly IProductRepository _repository;
    private readonly IDatabaseContext _dbContext;

    public ProductService(IProductRepository repository, IDatabaseContext databaseContext)
    {
        _repository = repository;
        _dbContext = databaseContext;
    }


    public async Task<Result<Product>> GetByIdAsync(int Id)
    {
        Product product = await _repository.GetByIdAsync(Id);

        if (product == null)
            return Result<Product>.Failure($"No product exist with ID = {Id}.", Result.FailedReasonEnum.NotFound);

        return Result<Product>.Success(product);
    }


    public async Task<Result<Product>> CreateAsync(CreateProductDto dto)
    {
        if (await _repository.ExistsByCodeAsync(dto.Code))
            return Result<Product>.Failure("A product with the same code already exists.", FailedReasonEnum.BusinnessLogic);

        var productResult = Product.Create(
            dto.Name,
            dto.Code,
            dto.Category,
            dto.Description);

        if (productResult.IsFailure)
            return Result<Product>.Failure(productResult.Error!, FailedReasonEnum.Validation);

        await _repository.AddAsync(productResult.Value!);

        var result = await _dbContext.SaveChangesAsync();

        if (result.IsSuccess)
            return Result<Product>.Success(productResult.Value!);
        else
            return Result<Product>.Failure(result.Error!, FailedReasonEnum.DbRestriction);

    }
    public async Task<Result> DeleteAsync(int Id)
    {
        Product product = await _repository.GetByIdAsync(Id);

        if (product == null)
            return Result.Failure($"No product exist with ID = {Id}.", Result.FailedReasonEnum.NotFound );


        var result = product.Delete();

        if (result.IsFailure)
            return Result.Failure(result.Error!,Result.FailedReasonEnum.Forbidden);


        _repository.Delete(product);

        var DBresult = await _dbContext.SaveChangesAsync();

        if (DBresult.IsSuccess)
            return Result.Success();
        else
            return Result.Failure(DBresult.Error!, FailedReasonEnum.DbRestriction);

    }



    public async Task<List<ListProductDto>> GetProductsCatalogAsync()
    {
        return await _repository.GetProductsCatalogAsync();
    }

    public async Task<List<ProductDto>> GetProductsAsync()
    {
        return await _repository.GetProductsAsync();
    }

    private ProductDto ConvertToProductDto(Product product)
    {
        return new ProductDto
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            Code = product.Code,
            Category = product.Category
        };

    }
    public async Task<Result<Product>> UpdateAsync(UpdateProductDto Updatedproduct)
    {
        Product product = await _repository.GetByIdAsync(Updatedproduct.Id);

        if(product == null)
            return Result<Product>.Failure($"No product exist with ID = {Updatedproduct.Id}.", FailedReasonEnum.NotFound);


        var result = product.Update(Updatedproduct.Name, Updatedproduct.Description);

        if (result.IsFailure)
            return Result<Product>.Failure(result.Error!, FailedReasonEnum.BusinnessLogic);


        _repository.Update(product);

        var DBresult = await _dbContext.SaveChangesAsync();

        if (DBresult.IsSuccess)
            return Result<Product>.Success(product);
        else
            return Result<Product>.Failure(DBresult.Error!, FailedReasonEnum.DbRestriction);

    }
}