import { useState, useMemo, useEffect } from 'react';
import { useSearch } from '@tanstack/react-router';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useGetAllCategories } from '../hooks/queries/useCategories';
import { useGetAllProducts, useSearchProducts } from '../hooks/queries/useProducts';
import ProductCard from '../components/ProductCard';
import CategoryChips from '../components/CategoryChips';
import QueryState from '../components/QueryState';
import { Button } from '@/components/ui/button';
import { useCatalogRecovery } from '../hooks/useCatalogRecovery';

const PRODUCTS_PER_PAGE = 12;

export default function ProductsPage() {
  const search = useSearch({ strict: false }) as { q?: string; categoryId?: string };
  const [searchQuery, setSearchQuery] = useState(search.q || '');
  
  // Safely parse categoryId from URL, avoiding BigInt parsing errors
  const [selectedCategoryId, setSelectedCategoryId] = useState<bigint | null>(() => {
    if (!search.categoryId) return null;
    try {
      return BigInt(search.categoryId);
    } catch {
      return null;
    }
  });
  
  const [displayCount, setDisplayCount] = useState(PRODUCTS_PER_PAGE);

  const categoriesQuery = useGetAllCategories();
  const allProductsQuery = useGetAllProducts();
  
  // Trim search query before using it
  const trimmedSearchQuery = searchQuery.trim();
  const searchProductsQuery = useSearchProducts(trimmedSearchQuery);

  const productsQuery = trimmedSearchQuery ? searchProductsQuery : allProductsQuery;

  // Catalog recovery for transient failures
  const { isRecovering, attemptRecovery, manualRetry, resetRecovery, canRetry } = useCatalogRecovery();

  // Auto-recovery: detect transient failures and attempt recovery
  useEffect(() => {
    const shouldAttemptCategoriesRecovery = 
      categoriesQuery.isError && 
      !isRecovering && 
      canRetry &&
      categoriesQuery.failureCount === 1;

    const shouldAttemptProductsRecovery = 
      productsQuery.isError && 
      !isRecovering && 
      canRetry &&
      productsQuery.failureCount === 1;

    if (shouldAttemptCategoriesRecovery || shouldAttemptProductsRecovery) {
      attemptRecovery();
    }
  }, [
    categoriesQuery.isError, 
    categoriesQuery.failureCount, 
    productsQuery.isError, 
    productsQuery.failureCount, 
    isRecovering, 
    canRetry, 
    attemptRecovery
  ]);

  // Reset recovery state when products load successfully
  useEffect(() => {
    if (categoriesQuery.isSuccess && productsQuery.isSuccess) {
      resetRecovery();
    }
  }, [categoriesQuery.isSuccess, productsQuery.isSuccess, resetRecovery]);

  const filteredProducts = useMemo(() => {
    if (!productsQuery.data) return [];
    
    let products = productsQuery.data;
    
    if (selectedCategoryId !== null) {
      products = products.filter(
        (p) => p.categoryId.toString() === selectedCategoryId.toString()
      );
    }
    
    return products;
  }, [productsQuery.data, selectedCategoryId]);

  const displayedProducts = filteredProducts.slice(0, displayCount);
  const hasMore = displayCount < filteredProducts.length;

  const handleLoadMore = () => {
    setDisplayCount((prev) => prev + PRODUCTS_PER_PAGE);
  };

  const handleCategorySelect = (categoryId: bigint | null) => {
    setSelectedCategoryId(categoryId);
    setDisplayCount(PRODUCTS_PER_PAGE);
  };

  const handleRetry = async () => {
    const recovered = await manualRetry();
    if (!recovered) {
      // If recovery failed, try refetching both queries
      categoriesQuery.refetch();
      productsQuery.refetch();
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container-custom">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">All Products</h1>
          
          {/* Search Bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-8">
          <QueryState
            isLoading={categoriesQuery.isLoading || isRecovering}
            isError={categoriesQuery.isError && !isRecovering}
            error={categoriesQuery.error}
            errorMessage="Unable to load categories. Please try again."
            isEmpty={!categoriesQuery.data || categoriesQuery.data.length === 0}
            emptyMessage="No categories available"
            onRetry={handleRetry}
          >
            <CategoryChips
              categories={categoriesQuery.data || []}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={handleCategorySelect}
            />
          </QueryState>
        </div>

        {/* Products Grid */}
        <QueryState
          isLoading={productsQuery.isLoading || isRecovering}
          isError={productsQuery.isError && !isRecovering}
          error={productsQuery.error}
          errorMessage="Unable to load products. Please try again."
          isEmpty={displayedProducts.length === 0}
          emptyMessage={
            trimmedSearchQuery
              ? `No products found for "${trimmedSearchQuery}"`
              : selectedCategoryId
              ? 'No products in this category'
              : 'No products available'
          }
          onRetry={handleRetry}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayedProducts.map((product) => {
              const category = categoriesQuery.data?.find(
                (c) => c.id.toString() === product.categoryId.toString()
              );
              return (
                <ProductCard
                  key={product.id.toString()}
                  product={product}
                  category={category?.name}
                />
              );
            })}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="mt-8 text-center">
              <Button onClick={handleLoadMore} variant="outline" size="lg">
                Load More Products
              </Button>
            </div>
          )}
        </QueryState>
      </div>
    </div>
  );
}
