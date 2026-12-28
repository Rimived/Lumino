import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { ProductCard } from "@/components/product/product-card";

const mockProduct = {
  id: 1,
  name: "Test Product",
  slug: "test-product",
  sku: "SKU-001",
  basePrice: 99.99,
  discountPrice: 79.99,
  brand: { name: "Test Brand" },
  images: [{ url: "https://example.com/image.jpg", isPrimary: true }],
  variants: [],
  isNewArrival: false,
  isBestseller: false,
  isActive: true,
};

describe("ProductCard Component", () => {
  it("renders product name and price", () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText("Test Product")).toBeInTheDocument();
    expect(screen.getByText("$99.99")).toBeInTheDocument();
  });

  it("renders discounted price when available", () => {
    render(<ProductCard product={mockProduct} />);
    expect(screen.getByText("$79.99")).toBeInTheDocument();
  });

  it("calls onClick when product card is clicked", () => {
    const handleClick = vi.fn();
    render(<ProductCard product={mockProduct} onTap={handleClick} />);
    fireEvent.click(screen.getByText("Test Product"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("renders new arrival badge", () => {
    const newProduct = { ...mockProduct, isNewArrival: true };
    render(<ProductCard product={newProduct} />);
    expect(screen.getByText("New")).toBeInTheDocument();
  });
});
