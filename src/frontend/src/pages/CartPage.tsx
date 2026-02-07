import { Link, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart, useUpdateCartItem, useRemoveFromCart, useCartTotal } from '../state/cart';
import { useGetAllProducts } from '../hooks/queries/useProducts';
import { getProductImageUrl } from '../utils/images';
import CartSummary from '../components/CartSummary';
import QueryState from '../components/QueryState';
import { toast } from 'sonner';

export default function CartPage() {
  const navigate = useNavigate();
  const { items } = useCart();
  const productsQuery = useGetAllProducts();
  const updateCartItem = useUpdateCartItem();
  const removeFromCart = useRemoveFromCart();
  const { subtotal, total } = useCartTotal();

  const cartItems = items
    .map((item) => {
      const product = productsQuery.data?.find((p) => p.id.toString() === item.productId.toString());
      return product ? { ...item, product } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const handleUpdateQuantity = async (productId: bigint, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      await updateCartItem.mutateAsync({ productId, quantity: BigInt(newQuantity) });
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const handleRemove = async (productId: bigint, productName: string) => {
    try {
      await removeFromCart.mutateAsync(productId);
      toast.success(`${productName} removed from cart`);
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  return (
    <div className="container-custom py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      <QueryState
        isLoading={productsQuery.isLoading}
        isError={productsQuery.isError}
        error={productsQuery.error}
        isEmpty={items.length === 0}
        emptyMessage="Your cart is empty"
        onRetry={() => productsQuery.refetch()}
      >
        {items.length > 0 && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => {
                const imageUrl = getProductImageUrl(item.product.id);
                const itemTotal = Number(item.product.price) * Number(item.quantity);

                return (
                  <Card key={item.productId.toString()}>
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <Link
                          to="/products/$productId"
                          params={{ productId: item.productId.toString() }}
                          className="shrink-0"
                        >
                          <img
                            src={imageUrl}
                            alt={item.product.name}
                            className="w-24 h-24 object-cover rounded-md"
                            onError={(e) => {
                              e.currentTarget.src = '/assets/generated/product-placeholder.dim_512x512.png';
                            }}
                          />
                        </Link>
                        <div className="flex-1 space-y-2">
                          <Link
                            to="/products/$productId"
                            params={{ productId: item.productId.toString() }}
                          >
                            <h3 className="font-semibold hover:text-primary transition-colors">
                              {item.product.name}
                            </h3>
                          </Link>
                          <p className="text-lg font-bold text-primary">
                            MRP ₹{Number(item.product.price).toLocaleString()}
                          </p>
                          <div className="flex items-center gap-3">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                handleUpdateQuantity(item.productId, Number(item.quantity) - 1)
                              }
                              disabled={Number(item.quantity) <= 1 || updateCartItem.isPending}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="font-semibold w-8 text-center">{item.quantity.toString()}</span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                handleUpdateQuantity(item.productId, Number(item.quantity) + 1)
                              }
                              disabled={
                                Number(item.quantity) >= Number(item.product.inventoryCount) ||
                                updateCartItem.isPending
                              }
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <div className="text-right space-y-2">
                          <p className="font-bold">₹{itemTotal.toLocaleString()}</p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemove(item.productId, item.product.name)}
                            disabled={removeFromCart.isPending}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Order Summary */}
            <div className="space-y-4">
              <CartSummary subtotal={subtotal} total={total} />
              <Button size="lg" className="w-full" onClick={() => navigate({ to: '/checkout' })}>
                <ShoppingBag className="h-5 w-5 mr-2" />
                Proceed to Checkout
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link to="/products">Continue Shopping</Link>
              </Button>
            </div>
          </div>
        )}

        {items.length === 0 && (
          <div className="text-center py-12">
            <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <p className="text-xl font-semibold mb-2">Your cart is empty</p>
            <p className="text-muted-foreground mb-6">Add some products to get started</p>
            <Button asChild>
              <Link to="/products">Browse Products</Link>
            </Button>
          </div>
        )}
      </QueryState>
    </div>
  );
}
