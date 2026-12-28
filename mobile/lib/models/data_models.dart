import 'package:equatable/equatable.dart';
import 'package:uuid/uuid.dart';

class User extends Equatable {
  final String id;
  final String firstName;
  final String lastName;
  final String email;
  final String? phone;
  final bool emailVerified;
  final bool isActive;
  final List<String> roles;

  String get fullName => '$firstName $lastName';

  const User({
    required this.id,
    required this.firstName,
    required this.lastName,
    required this.email,
    this.phone,
    this.emailVerified = false,
    this.isActive = true,
    this.roles = const [],
  });

  @override
  List<Object?> get props => [id, email, fullName, roles];

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id']?.toString() ?? '',
      firstName: json['firstName'] ?? '',
      lastName: json['lastName'] ?? '',
      email: json['email'] ?? '',
      phone: json['phone'],
      emailVerified: json['emailVerified'] ?? false,
      isActive: json['isActive'] ?? true,
      roles: (json['roles'] as List<dynamic>?)?.cast<String>() ?? [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'firstName': firstName,
      'lastName': lastName,
      'email': email,
      'phone': phone,
      'emailVerified': emailVerified,
      'isActive': isActive,
      'roles': roles,
    };
  }
}

class AuthResponse extends Equatable {
  final String accessToken;
  final String refreshToken;
  final String tokenType;
  final String userId;
  final String email;
  final String fullName;
  final List<String> roles;

  const AuthResponse({
    required this.accessToken,
    required this.refreshToken,
    this.tokenType = 'Bearer',
    required this.userId,
    required this.email,
    required this.fullName,
    required this.roles,
  });

  @override
  List<Object?> get props => [accessToken, refreshToken, userId, email, roles];

  factory AuthResponse.fromJson(Map<String, dynamic> json) {
    return AuthResponse(
      accessToken: json['accessToken'] ?? '',
      refreshToken: json['refreshToken'] ?? '',
      tokenType: json['tokenType'] ?? 'Bearer',
      userId: json['userId']?.toString() ?? '',
      email: json['email'] ?? '',
      fullName: json['fullName'] ?? '',
      roles: (json['roles'] as List<dynamic>?)?.cast<String>() ?? [],
    );
  }
}

class Address extends Equatable {
  final String id;
  final String type;
  final String firstName;
  final String lastName;
  final String street;
  final String? apartment;
  final String city;
  final String state;
  final String postalCode;
  final String country;
  final String? phone;
  final bool isDefault;

  String get fullName => '$firstName $lastName';

  const Address({
    required this.id,
    required this.type,
    required this.firstName,
    required this.lastName,
    required this.street,
    this.apartment,
    required this.city,
    required this.state,
    required this.postalCode,
    required this.country,
    this.phone,
    this.isDefault = false,
  });

  @override
  List<Object?> get props => [id, type, street, city, state, postalCode, country];

  factory Address.fromJson(Map<String, dynamic> json) {
    return Address(
      id: json['id']?.toString() ?? '',
      type: json['type'] ?? 'HOME',
      firstName: json['firstName'] ?? '',
      lastName: json['lastName'] ?? '',
      street: json['street'] ?? '',
      apartment: json['apartment'],
      city: json['city'] ?? '',
      state: json['state'] ?? '',
      postalCode: json['postalCode'] ?? '',
      country: json['country'] ?? '',
      phone: json['phone'],
      isDefault: json['isDefault'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'type': type,
      'firstName': firstName,
      'lastName': lastName,
      'street': street,
      'apartment': apartment,
      'city': city,
      'state': state,
      'postalCode': postalCode,
      'country': country,
      'phone': phone,
      'isDefault': isDefault,
    };
  }
}

class Category extends Equatable {
  final int id;
  final String name;
  final String slug;
  final String? description;
  final String? imageUrl;
  final int? parentId;
  final bool isActive;
  final int sortOrder;

  const Category({
    required this.id,
    required this.name,
    required this.slug,
    this.description,
    this.imageUrl,
    this.parentId,
    this.isActive = true,
    this.sortOrder = 0,
  });

  @override
  List<Object?> get props => [id, name, slug];

  factory Category.fromJson(Map<String, dynamic> json) {
    return Category(
      id: json['id'] ?? 0,
      name: json['name'] ?? '',
      slug: json['slug'] ?? '',
      description: json['description'],
      imageUrl: json['imageUrl'],
      parentId: json['parentId'],
      isActive: json['isActive'] ?? true,
      sortOrder: json['sortOrder'] ?? 0,
    );
  }
}

class Brand extends Equatable {
  final int id;
  final String name;
  final String slug;
  final String? description;
  final String? logoUrl;
  final String? website;
  final bool isActive;

  const Brand({
    required this.id,
    required this.name,
    required this.slug,
    this.description,
    this.logoUrl,
    this.website,
    this.isActive = true,
  });

  @override
  List<Object?> get props => [id, name, slug];

  factory Brand.fromJson(Map<String, dynamic> json) {
    return Brand(
      id: json['id'] ?? 0,
      name: json['name'] ?? '',
      slug: json['slug'] ?? '',
      description: json['description'],
      logoUrl: json['logoUrl'],
      website: json['website'],
      isActive: json['isActive'] ?? true,
    );
  }
}

class ProductImage extends Equatable {
  final int id;
  final String url;
  final String? altText;
  final int sortOrder;
  final bool isPrimary;

  const ProductImage({
    required this.id,
    required this.url,
    this.altText,
    this.sortOrder = 0,
    this.isPrimary = false,
  });

  @override
  List<Object?> get props => [id, url];

  factory ProductImage.fromJson(Map<String, dynamic> json) {
    return ProductImage(
      id: json['id'] ?? 0,
      url: json['url'] ?? '',
      altText: json['altText'],
      sortOrder: json['sortOrder'] ?? 0,
      isPrimary: json['isPrimary'] ?? false,
    );
  }
}

class ProductVariant extends Equatable {
  final int id;
  final int productId;
  final String variantName;
  final String? skuSuffix;
  final double? priceAdjustment;
  final int stockQuantity;
  final bool isActive;

  const ProductVariant({
    required this.id,
    required this.productId,
    required this.variantName,
    this.skuSuffix,
    this.priceAdjustment,
    this.stockQuantity = 0,
    this.isActive = true,
  });

  @override
  List<Object?> get props => [id, variantName];

  factory ProductVariant.fromJson(Map<String, dynamic> json) {
    return ProductVariant(
      id: json['id'] ?? 0,
      productId: json['productId'] ?? 0,
      variantName: json['variantName'] ?? '',
      skuSuffix: json['skuSuffix'],
      priceAdjustment: (json['priceAdjustment'] as num?)?.toDouble(),
      stockQuantity: json['stockQuantity'] ?? 0,
      isActive: json['isActive'] ?? true,
    );
  }
}

class Product extends Equatable {
  final int id;
  final int categoryId;
  final int brandId;
  final String name;
  final String slug;
  final String? sku;
  final String? description;
  final String? shortDescription;
  final double basePrice;
  final double? discountPrice;
  final int? weightGrams;
  final int? lengthCm;
  final int? widthCm;
  final int? heightCm;
  final bool isActive;
  final bool isFeatured;
  final bool isBestseller;
  final bool isNewArrival;
  final Category category;
  final Brand brand;
  final List<ProductImage> images;
  final List<ProductVariant> variants;
  final double? averageRating;
  final int? reviewCount;

  double get effectivePrice => discountPrice ?? basePrice;

  bool get hasDiscount => discountPrice != null && discountPrice! < basePrice;

  const Product({
    required this.id,
    required this.categoryId,
    required this.brandId,
    required this.name,
    required this.slug,
    this.sku,
    this.description,
    this.shortDescription,
    required this.basePrice,
    this.discountPrice,
    this.weightGrams,
    this.lengthCm,
    this.widthCm,
    this.heightCm,
    this.isActive = true,
    this.isFeatured = false,
    this.isBestseller = false,
    this.isNewArrival = false,
    required this.category,
    required this.brand,
    this.images = const [],
    this.variants = const [],
    this.averageRating,
    this.reviewCount,
  });

  @override
  List<Object?> get props => [
    id,
    name,
    slug,
    sku,
    basePrice,
    discountPrice,
    isFeatured,
    isBestseller,
    isNewArrival,
  ];

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'] ?? 0,
      categoryId: json['categoryId'] ?? 0,
      brandId: json['brandId'] ?? 0,
      name: json['name'] ?? '',
      slug: json['slug'] ?? '',
      sku: json['sku'],
      description: json['description'],
      shortDescription: json['shortDescription'],
      basePrice: (json['basePrice'] as num?)?.toDouble() ?? 0.0,
      discountPrice: (json['discountPrice'] as num?)?.toDouble(),
      weightGrams: json['weightGrams'],
      lengthCm: json['lengthCm'],
      widthCm: json['widthCm'],
      heightCm: json['heightCm'],
      isActive: json['isActive'] ?? true,
      isFeatured: json['isFeatured'] ?? false,
      isBestseller: json['isBestseller'] ?? false,
      isNewArrival: json['isNewArrival'] ?? false,
      category: Category.fromJson(json['category'] ?? {}),
      brand: Brand.fromJson(json['brand'] ?? {}),
      images: (json['images'] as List<dynamic>?)
          ?.map((e) => ProductImage.fromJson(e))
          .toList() ?? [],
      variants: (json['variants'] as List<dynamic>?)
          ?.map((e) => ProductVariant.fromJson(e))
          .toList() ?? [],
      averageRating: (json['averageRating'] as num?)?.toDouble(),
      reviewCount: json['reviewCount'],
    );
  }
}

class CartItem extends Equatable {
  final String id;
  final int productId;
  final String productName;
  final String productSlug;
  final String? productImageUrl;
  final int? variantId;
  final String? variantName;
  final int quantity;
  final double unitPrice;
  final double? discount;
  final double total;
  final int? stockQuantity;
  final bool inStock;

  CartItem({
    required this.id,
    required this.productId,
    required this.productName,
    required this.productSlug,
    this.productImageUrl,
    this.variantId,
    this.variantName,
    required this.quantity,
    required this.unitPrice,
    this.discount,
    required this.total,
    this.stockQuantity,
    this.inStock = true,
  });

  @override
  List<Object?> get props => [
    id, productId, variantId, quantity, unitPrice, total, inStock,
  ];

  factory CartItem.fromJson(Map<String, dynamic> json) {
    return CartItem(
      id: json['id']?.toString() ?? const Uuid().v4(),
      productId: json['productId'] ?? 0,
      productName: json['productName'] ?? '',
      productSlug: json['productSlug'] ?? '',
      productImageUrl: json['productImageUrl'],
      variantId: json['variantId'],
      variantName: json['variantName'],
      quantity: json['quantity'] ?? 1,
      unitPrice: (json['unitPrice'] as num?)?.toDouble() ?? 0.0,
      discount: (json['discount'] as num?)?.toDouble(),
      total: (json['total'] as num?)?.toDouble() ?? 0.0,
      stockQuantity: json['stockQuantity'],
      inStock: json['inStock'] ?? true,
    );
  }
}

class Cart extends Equatable {
  final int id;
  final List<CartItem> items;
  final double subtotal;
  final int totalItems;
  final double discountAmount;
  final double finalTotal;
  final int itemCount;

  const Cart({
    required this.id,
    required this.items,
    required this.subtotal,
    required this.totalItems,
    required this.discountAmount,
    required this.finalTotal,
    required this.itemCount,
  });

  @override
  List<Object?> get props => [id, items, subtotal, finalTotal];

  factory Cart.fromJson(Map<String, dynamic> json) {
    return Cart(
      id: json['id'] ?? 0,
      items: (json['items'] as List<dynamic>?)
          ?.map((e) => CartItem.fromJson(e))
          .toList() ?? [],
      subtotal: (json['subtotal'] as num?)?.toDouble() ?? 0.0,
      totalItems: json['totalItems'] ?? 0,
      discountAmount: (json['discountAmount'] as num?)?.toDouble() ?? 0.0,
      finalTotal: (json['finalTotal'] as num?)?.toDouble() ?? 0.0,
      itemCount: json['itemCount'] ?? 0,
    );
  }
}

class OrderItem extends Equatable {
  final int id;
  final int productId;
  final String productName;
  final String productSlug;
  final String? productImageUrl;
  final int? variantId;
  final String? variantName;
  final int quantity;
  final double unitPrice;
  final double? discount;
  final double total;

  const OrderItem({
    required this.id,
    required this.productId,
    required this.productName,
    required this.productSlug,
    this.productImageUrl,
    this.variantId,
    this.variantName,
    required this.quantity,
    required this.unitPrice,
    this.discount,
    required this.total,
  });

  @override
  List<Object?> get props => [id, productId, quantity, total];

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      id: json['id'] ?? 0,
      productId: json['productId'] ?? 0,
      productName: json['productName'] ?? '',
      productSlug: json['productSlug'] ?? '',
      productImageUrl: json['productImageUrl'],
      variantId: json['variantId'],
      variantName: json['variantName'],
      quantity: json['quantity'] ?? 1,
      unitPrice: (json['unitPrice'] as num?)?.toDouble() ?? 0.0,
      discount: (json['discount'] as num?)?.toDouble(),
      total: (json['total'] as num?)?.toDouble() ?? 0.0,
    );
  }
}

class Payment extends Equatable {
  final int id;
  final String transactionId;
  final double amount;
  final String provider;
  final String status;
  final String? paymentMethod;
  final String? paidAt;

  const Payment({
    required this.id,
    required this.transactionId,
    required this.amount,
    required this.provider,
    required this.status,
    this.paymentMethod,
    this.paidAt,
  });

  @override
  List<Object?> get props => [id, transactionId, status];

  factory Payment.fromJson(Map<String, dynamic> json) {
    return Payment(
      id: json['id'] ?? 0,
      transactionId: json['transactionId'] ?? '',
      amount: (json['amount'] as num?)?.toDouble() ?? 0.0,
      provider: json['provider'] ?? '',
      status: json['status'] ?? '',
      paymentMethod: json['paymentMethod'],
      paidAt: json['paidAt'],
    );
  }
}

class Order extends Equatable {
  final int id;
  final String orderNumber;
  final String status;
  final double subtotal;
  final double shippingCharges;
  final double taxAmount;
  final double discountAmount;
  final double totalAmount;
  final String? couponCode;
  final String paymentStatus;
  final String? shippingAddress;
  final String? billingAddress;
  final String? trackingNumber;
  final String? estimatedDelivery;
  final String createdAt;
  final String? updatedAt;
  final List<OrderItem> items;
  final Payment? payment;

  const Order({
    required this.id,
    required this.orderNumber,
    required this.status,
    required this.subtotal,
    required this.shippingCharges,
    required this.taxAmount,
    required this.discountAmount,
    required this.totalAmount,
    this.couponCode,
    required this.paymentStatus,
    this.shippingAddress,
    this.billingAddress,
    this.trackingNumber,
    this.estimatedDelivery,
    required this.createdAt,
    this.updatedAt,
    this.items = const [],
    this.payment,
  });

  @override
  List<Object?> get props => [id, orderNumber, status, totalAmount, paymentStatus];

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['id'] ?? 0,
      orderNumber: json['orderNumber'] ?? '',
      status: json['status'] ?? '',
      subtotal: (json['subtotal'] as num?)?.toDouble() ?? 0.0,
      shippingCharges: (json['shippingCharges'] as num?)?.toDouble() ?? 0.0,
      taxAmount: (json['taxAmount'] as num?)?.toDouble() ?? 0.0,
      discountAmount: (json['discountAmount'] as num?)?.toDouble() ?? 0.0,
      totalAmount: (json['totalAmount'] as num?)?.toDouble() ?? 0.0,
      couponCode: json['couponCode'],
      paymentStatus: json['paymentStatus'] ?? '',
      shippingAddress: json['shippingAddress'],
      billingAddress: json['billingAddress'],
      trackingNumber: json['trackingNumber'],
      estimatedDelivery: json['estimatedDelivery'],
      createdAt: json['createdAt'] ?? '',
      updatedAt: json['updatedAt'],
      items: (json['items'] as List<dynamic>?)
          ?.map((e) => OrderItem.fromJson(e))
          .toList() ?? [],
      payment: json['payment'] != null ? Payment.fromJson(json['payment']) : null,
    );
  }
}

class Coupon extends Equatable {
  final int id;
  final String code;
  final String type;
  final double value;
  final double? minOrderValue;
  final double? maxDiscount;
  final int? usageLimit;
  final int usedCount;
  final String startsAt;
  final String expiresAt;
  final bool isActive;

  const Coupon({
    required this.id,
    required this.code,
    required this.type,
    required this.value,
    this.minOrderValue,
    this.maxDiscount,
    this.usageLimit,
    required this.usedCount,
    required this.startsAt,
    required this.expiresAt,
    required this.isActive,
  });

  @override
  List<Object?> get props => [id, code, type, value, isActive];

  factory Coupon.fromJson(Map<String, dynamic> json) {
    return Coupon(
      id: json['id'] ?? 0,
      code: json['code'] ?? '',
      type: json['type'] ?? '',
      value: (json['value'] as num?)?.toDouble() ?? 0.0,
      minOrderValue: (json['minOrderValue'] as num?)?.toDouble(),
      maxDiscount: (json['maxDiscount'] as num?)?.toDouble(),
      usageLimit: json['usageLimit'],
      usedCount: json['usedCount'] ?? 0,
      startsAt: json['startsAt'] ?? '',
      expiresAt: json['expiresAt'] ?? '',
      isActive: json['isActive'] ?? true,
    );
  }
}

class Notification extends Equatable {
  final int id;
  final String type;
  final String title;
  final String content;
  final String? data;
  final bool isRead;
  final String createdAt;
  final String? readAt;

  const Notification({
    required this.id,
    required this.type,
    required this.title,
    required this.content,
    this.data,
    required this.isRead,
    required this.createdAt,
    this.readAt,
  });

  @override
  List<Object?> get props => [id, title, isRead];

  factory Notification.fromJson(Map<String, dynamic> json) {
    return Notification(
      id: json['id'] ?? 0,
      type: json['type'] ?? '',
      title: json['title'] ?? '',
      content: json['content'] ?? '',
      data: json['data'],
      isRead: json['isRead'] ?? false,
      createdAt: json['createdAt'] ?? '',
      readAt: json['readAt'],
    );
  }
}

class Review extends Equatable {
  final int id;
  final int productId;
  final int userId;
  final int rating;
  final String? title;
  final String? comment;
  final bool isApproved;
  final bool isVerifiedPurchase;
  final String createdAt;

  const Review({
    required this.id,
    required this.productId,
    required this.userId,
    required this.rating,
    this.title,
    this.comment,
    this.isApproved = false,
    this.isVerifiedPurchase = false,
    required this.createdAt,
  });

  @override
  List<Object?> get props => [id, productId, rating];

  factory Review.fromJson(Map<String, dynamic> json) {
    return Review(
      id: json['id'] ?? 0,
      productId: json['productId'] ?? 0,
      userId: json['userId'] ?? 0,
      rating: json['rating'] ?? 0,
      title: json['title'],
      comment: json['comment'],
      isApproved: json['isApproved'] ?? false,
      isVerifiedPurchase: json['isVerifiedPurchase'] ?? false,
      createdAt: json['createdAt'] ?? '',
    );
  }
}
