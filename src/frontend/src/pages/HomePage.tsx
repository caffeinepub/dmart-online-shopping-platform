import { useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { ArrowRight, ShoppingBag, Truck, Shield } from 'lucide-react';
import { useGetAllCategories } from '../hooks/queries/useCategories';
import { useGetAllProducts } from '../hooks/queries/useProducts';
import ProductCard from '../components/ProductCard';
import QueryState from '../components/QueryState';
import { useCatalogRecovery } from '../hooks/useCatalogRecovery';

export default function HomePage() {
  const categoriesQuery = useGetAllCategories();
  const productsQuery = useGetAllProducts();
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

  // Reset recovery state when data loads successfully
  useEffect(() => {
    if (categoriesQuery.isSuccess && productsQuery.isSuccess) {
      resetRecovery();
    }
  }, [categoriesQuery.isSuccess, productsQuery.isSuccess, resetRecovery]);

  // Safely get featured products with fallback
  const featuredProducts = productsQuery.data?.slice(0, 8) ?? [];

  const handleCategoriesRetry = async () => {
    const recovered = await manualRetry();
    if (!recovered) {
      categoriesQuery.refetch();
    }
  };

  const handleProductsRetry = async () => {
    const recovered = await manualRetry();
    if (!recovered) {
      productsQuery.refetch();
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-accent/5 to-background">
        <div className="container-custom py-12 md:py-20">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Your Daily Needs,
                <span className="text-primary block">Delivered Fresh</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-md">
                Shop from a wide range of groceries, household essentials, and more. Quality products at unbeatable prices.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" asChild>
                  <Link to="/products">
                    Shop Now <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative">
              <img
                src="/assets/generated/grocery-hero.dim_1600x600.png"
                alt="Fresh Groceries"
                className="rounded-lg shadow-soft w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-muted/30">
        <div className="container-custom">
          <div className="grid sm:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Truck className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Free Delivery</h3>
              <p className="text-sm text-muted-foreground">On all orders above ₹500</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <ShoppingBag className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Wide Selection</h3>
              <p className="text-sm text-muted-foreground">Thousands of products to choose from</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Quality Assured</h3>
              <p className="text-sm text-muted-foreground">100% authentic products</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Shop by Category</h2>
            <Button variant="ghost" asChild>
              <Link to="/products">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <QueryState
            isLoading={categoriesQuery.isLoading || isRecovering}
            isError={categoriesQuery.isError && !isRecovering}
            error={categoriesQuery.error}
            errorMessage="Unable to load categories. Please try again."
            isEmpty={!categoriesQuery.data || categoriesQuery.data.length === 0}
            emptyMessage="No categories available"
            onRetry={handleCategoriesRetry}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {categoriesQuery.data?.map((category) => (
                <Link
                  key={category.id.toString()}
                  to="/products"
                  search={{ categoryId: category.id.toString() }}
                  className="group"
                >
                  <div className="p-6 rounded-lg bg-card border hover:border-primary hover:shadow-md transition-all text-center">
                    <h3 className="font-semibold group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </QueryState>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12 bg-muted/30">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Featured Products</h2>
            <Button variant="ghost" asChild>
              <Link to="/products">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <QueryState
            isLoading={productsQuery.isLoading || isRecovering}
            isError={productsQuery.isError && !isRecovering}
            error={productsQuery.error}
            errorMessage="Unable to load products. Please try again."
            isEmpty={featuredProducts.length === 0}
            emptyMessage="No products available"
            onRetry={handleProductsRetry}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredProducts.map((product) => {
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
          </QueryState>
        </div>
      </section>
    </div>
  );
}
