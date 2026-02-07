import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useMemo } from 'react';
import type { Product } from '../backend';
import { getProductImageUrl } from '../utils/images';
import { useAddToCart } from '../state/cart';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
  category?: string;
}

export default function ProductCard({ product, category }: ProductCardProps) {
  const addToCart = useAddToCart();
  
  // Memoize derived values to prevent unnecessary recalculations
  const imageUrl = useMemo(() => getProductImageUrl(product.id), [product.id]);
  const inStock = useMemo(() => Number(product.inventoryCount) > 0, [product.inventoryCount]);
  const price = useMemo(() => Number(product.price).toLocaleString(), [product.price]);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation when clicking add to cart
    e.stopPropagation();

    try {
      await addToCart.mutateAsync({ productId: product.id, quantity: BigInt(1) });
      toast.success(`${product.name} added to cart`);
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <Link to="/products/$productId" params={{ productId: product.id.toString() }}>
      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
        <CardContent className="p-4">
          <div className="aspect-square relative overflow-hidden rounded-lg bg-muted mb-4">
            <img
              src={imageUrl}
              alt={product.name}
              className="object-cover w-full h-full"
              onError={(e) => {
                e.currentTarget.src = '/assets/generated/product-placeholder.dim_512x512.png';
              }}
            />
            {!inStock && (
              <Badge variant="destructive" className="absolute top-2 right-2">
                Out of Stock
              </Badge>
            )}
          </div>
          <div className="space-y-2">
            {category && (
              <Badge variant="secondary" className="text-xs">
                {category}
              </Badge>
            )}
            <h3 className="font-semibold line-clamp-2">{product.name}</h3>
            <p className="text-xl font-bold text-primary">MRP ₹{price}</p>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <Button
            className="w-full"
            disabled={!inStock || addToCart.isPending}
            onClick={handleAddToCart}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {addToCart.isPending ? 'Adding...' : inStock ? 'Add to Cart' : 'Out of Stock'}
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}
