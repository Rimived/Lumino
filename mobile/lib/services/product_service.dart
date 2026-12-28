import '../core/network/api_client.dart';
import '../models/data_models.dart';

class ProductService {
  final ApiClient _apiClient = ApiClient();

  Future<List<Product>> getProducts({
    String? keyword,
    int? categoryId,
    int? brandId,
    double? minPrice,
    double? maxPrice,
    String sortBy = 'createdAt',
    String sortDir = 'desc',
    int page = 0,
    int size = 20,
  }) async {
    final response = await _apiClient.dio.get(
      '/products',
      queryParameters: {
        if (keyword != null) 'keyword': keyword,
        if (categoryId != null) 'categoryId': categoryId,
        if (brandId != null) 'brandId': brandId,
        if (minPrice != null) 'minPrice': minPrice,
        if (maxPrice != null) 'maxPrice': maxPrice,
        'sortBy': sortBy,
        'sortDir': sortDir,
        'page': page,
        'size': size,
      },
    );
    final data = response.data['data'] ?? response.data;
    final products = (data['content'] as List?)
        ?.map((e) => Product.fromJson(e))
        .toList() ?? [];
    return products;
  }

  Future<Product> getProduct(String slug) async {
    final response = await _apiClient.dio.get('/products/$slug');
    return Product.fromJson(response.data['data'] ?? response.data);
  }

  Future<List<Product>> getFeaturedProducts() async {
    final response = await _apiClient.dio.get('/products/featured');
    final data = response.data['data'] ?? response.data;
    return (data as List).map((e) => Product.fromJson(e)).toList();
  }

  Future<List<Product>> getBestsellerProducts() async {
    final response = await _apiClient.dio.get('/products/bestsellers');
    final data = response.data['data'] ?? response.data;
    return (data as List).map((e) => Product.fromJson(e)).toList();
  }

  Future<List<Product>> getNewArrivals() async {
    final response = await _apiClient.dio.get('/products/new-arrivals');
    final data = response.data['data'] ?? response.data;
    return (data as List).map((e) => Product.fromJson(e)).toList();
  }

  Future<List<Category>> getCategories() async {
    final response = await _apiClient.dio.get('/products/categories');
    final data = response.data['data'] ?? response.data;
    return (data as List).map((e) => Category.fromJson(e)).toList();
  }

  Future<List<Brand>> getBrands() async {
    final response = await _apiClient.dio.get('/products/brands');
    final data = response.data['data'] ?? response.data;
    return (data as List).map((e) => Brand.fromJson(e)).toList();
  }
}
