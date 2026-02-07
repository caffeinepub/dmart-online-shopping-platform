import { useParams, Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import { useGetOrder } from '../hooks/queries/useOrders';
import QueryState from '../components/QueryState';

export default function OrderConfirmationPage() {
  const { orderId } = useParams({ strict: false }) as { orderId: string };
  const orderQuery = useGetOrder(BigInt(orderId));

  return (
    <div className="container-custom py-12">
      <QueryState
        isLoading={orderQuery.isLoading}
        isError={orderQuery.isError}
        error={orderQuery.error}
        isEmpty={!orderQuery.data}
        emptyMessage="Order not found"
        onRetry={() => orderQuery.refetch()}
      >
        {orderQuery.data && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
              <CardTitle className="text-2xl">Order Placed Successfully!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center space-y-2">
                <p className="text-muted-foreground">Your order has been confirmed</p>
                <p className="text-2xl font-bold">Order #{orderQuery.data.id.toString()}</p>
              </div>

              <div className="bg-muted/50 rounded-lg p-6 space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Items</span>
                  <span className="font-semibold">{orderQuery.data.items.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Amount</span>
                  <span className="font-bold text-primary text-lg">
                    ₹{Number(orderQuery.data.totalAmount).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">Order Items</h3>
                {orderQuery.data.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>
                      {item.productName} × {item.quantity.toString()}
                    </span>
                    <span>₹{(Number(item.price) * Number(item.quantity)).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button asChild className="flex-1">
                  <Link to="/my-orders">View My Orders</Link>
                </Button>
                <Button variant="outline" asChild className="flex-1">
                  <Link to="/products">Continue Shopping</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </QueryState>
    </div>
  );
}
