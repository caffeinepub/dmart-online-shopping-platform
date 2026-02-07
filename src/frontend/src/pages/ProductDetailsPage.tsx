import { useParams, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Minus, Plus, ArrowLeft } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useGetAllProducts } from '../hooks/queries/useProducts';
import { useGetAllCategories } from '../hooks/queries/useCategories';
import { getProductImageUrl } from '../utils/images';
import { useAddToCart } from '../state/cart';
import { toast } from 'sonner';
import QueryState from '../components/QueryState';

export default function ProductDetailsPage() {
  const { productId } = useParams({ strict: false }) as { productId: string };
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);

  const productsQuery = useGetAllProducts();
  const categoriesQuery = useGetAllCategories();
  const addToCart = useAddToCart();

  const product = useMemo(() => {
    return productsQuery.data?.find((p) => p.id.toString() === productId);
  }, [productsQuery.data, productId]);

  const category = useMemo(() => {
    if (!product || !categoriesQuery.data) return undefined;
    return categoriesQuery.data.find(
      (c) => c.id.toString() === product.categoryId.toString()
    );
  }, [product, categoriesQuery.data]);

  const imageUrl = useMemo(() => {
    return product ? getProductImageUrl(product.id) : '';
  }, [product]);

  const inStock = product ? Number(product.inventoryCount) > 0 : false;
  const maxQuantity = product ? Number(product.inventoryCount) : 0;

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      await addToCart.mutateAsync({ productId: product.id, quantity: BigInt(quantity) });
      toast.success(`${quantity} × ${product.name} added to cart`);
      setQuantity(1);
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <div className="container-custom py-8">
      <Button variant="ghost" onClick={() => navigate({ to: '/products' })} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Products
      </Button>

      <QueryState
        isLoading={productsQuery.isLoading || categoriesQuery.isLoading}
        isError={productsQuery.isError}
        error={productsQuery.error}
        isEmpty={!product}
        emptyMessage="Product not found"
        onRetry={() => productsQuery.refetch()}
      >
        {product && (
          <div className="grid md:grid-cols-2 gap-8">
            {/* Product Image */}
            <div className="relative">
              <Card>
                <CardContent className="p-6">
                  <div className="aspect-square relative overflow-hidden rounded-lg bg-muted">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="object-cover w-full h-full"
                      onError={(e) => {
                        e.currentTarget.src = '/assets/generated/product-placeholder.dim_512x512.png';
                      }}
                    />
                    {!inStock && (
                      <Badge variant="destructive" className="absolute top-4 right-4">
                        Out of Stock
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Product Details */}
            <div className="space-y-6">
              <div>
                {category && (
                  <Badge variant="secondary" className="mb-2">
                    {category.name}
                  </Badge>
                )}
                <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
                <p className="text-3xl font-bold text-primary">
                  MRP ₹{Number(product.price).toLocaleString()}
                </p>
              </div>

              <Separator />

              <div>
                <h2 className="font-semibold mb-2">Description</h2>
                <p className="text-muted-foreground">{product.description}</p>
              </div>

              <div>
                <h2 className="font-semibold mb-2">Availability</h2>
                <p className="text-muted-foreground">
                  {inStock ? (
                    <>
                      <span className="text-green-600 font-medium">In Stock</span> ({maxQuantity} available)
                    </>
                  ) : (
                    <span className="text-destructive font-medium">Out of Stock</span>
                  )}
                </p>
              </div>

              {inStock && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <div>
                      <h2 className="font-semibold mb-3">Quantity</h2>
                      <div className="flex items-center gap-3">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          disabled={quantity <= 1}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                          disabled={quantity >= maxQuantity}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <Button
                      size="lg"
                      className="w-full"
                      onClick={handleAddToCart}
                      disabled={addToCart.isPending}
                    >
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      {addToCart.isPending ? 'Adding...' : 'Add to Cart'}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </QueryState>
    </div>
  );
}
