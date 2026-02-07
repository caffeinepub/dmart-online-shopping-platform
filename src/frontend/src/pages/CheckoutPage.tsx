import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useCart, useCartTotal } from '../state/cart';
import { useGetAllProducts } from '../hooks/queries/useProducts';
import { usePlaceOrder } from '../hooks/queries/useOrders';
import CartSummary from '../components/CartSummary';
import RequireAuth from '../components/RequireAuth';
import { toast } from 'sonner';
import { getProductImageUrl } from '../utils/images';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items } = useCart();
  const productsQuery = useGetAllProducts();
  const placeOrder = usePlaceOrder();
  const { subtotal, total } = useCartTotal();

  const [shippingInfo, setShippingInfo] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    phone: '',
  });

  const cartItems = items
    .map((item) => {
      const product = productsQuery.data?.find((p) => p.id.toString() === item.productId.toString());
      return product ? { ...item, product } : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingInfo({ ...shippingInfo, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async () => {
    // Validate form
    if (!shippingInfo.name || !shippingInfo.email || !shippingInfo.address || !shippingInfo.city || !shippingInfo.postalCode || !shippingInfo.phone) {
      toast.error('Please fill in all shipping information');
      return;
    }

    try {
      const order = await placeOrder.mutateAsync();
      toast.success('Order placed successfully!');
      navigate({ to: '/order-confirmation/$orderId', params: { orderId: order.id.toString() } });
    } catch (error) {
      toast.error('Failed to place order');
    }
  };

  return (
    <RequireAuth>
      <div className="container-custom py-8">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Shipping Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Shipping Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      name="name"
                      value={shippingInfo.name}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={shippingInfo.email}
                      onChange={handleInputChange}
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    name="address"
                    value={shippingInfo.address}
                    onChange={handleInputChange}
                    placeholder="123 Main St"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      name="city"
                      value={shippingInfo.city}
                      onChange={handleInputChange}
                      placeholder="Mumbai"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      name="postalCode"
                      value={shippingInfo.postalCode}
                      onChange={handleInputChange}
                      placeholder="400001"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={shippingInfo.phone}
                    onChange={handleInputChange}
                    placeholder="+91 98765 43210"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Order Review */}
            <Card>
              <CardHeader>
                <CardTitle>Order Review</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {cartItems.map((item) => {
                    const imageUrl = getProductImageUrl(item.product.id);
                    const itemTotal = Number(item.product.price) * Number(item.quantity);

                    return (
                      <div key={item.productId.toString()} className="flex gap-4">
                        <img
                          src={imageUrl}
                          alt={item.product.name}
                          className="w-16 h-16 object-cover rounded-md"
                          onError={(e) => {
                            e.currentTarget.src = '/assets/generated/product-placeholder.dim_512x512.png';
                          }}
                        />
                        <div className="flex-1">
                          <h4 className="font-semibold">{item.product.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            Quantity: {item.quantity.toString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">₹{itemTotal.toLocaleString()}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
            <CartSummary subtotal={subtotal} total={total} />
            <Button
              size="lg"
              className="w-full"
              onClick={handlePlaceOrder}
              disabled={placeOrder.isPending || items.length === 0}
            >
              {placeOrder.isPending ? 'Placing Order...' : 'Place Order'}
            </Button>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
