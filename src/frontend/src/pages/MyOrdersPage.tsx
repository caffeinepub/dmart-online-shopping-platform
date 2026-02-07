import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package } from 'lucide-react';
import { useGetMyOrders } from '../hooks/queries/useOrders';
import RequireAuth from '../components/RequireAuth';
import QueryState from '../components/QueryState';
import OrderDetailsDialog from '../components/OrderDetailsDialog';
import type { Order_ } from '../backend';

export default function MyOrdersPage() {
  const ordersQuery = useGetMyOrders();
  const [selectedOrder, setSelectedOrder] = useState<Order_ | null>(null);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'default';
      case 'shipped':
        return 'secondary';
      case 'confirmed':
        return 'outline';
      case 'cancelled':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <RequireAuth message="Please sign in to view your orders">
      <div className="container-custom py-8">
        <h1 className="text-3xl font-bold mb-8">My Orders</h1>

        <QueryState
          isLoading={ordersQuery.isLoading}
          isError={ordersQuery.isError}
          error={ordersQuery.error}
          isEmpty={!ordersQuery.data?.length}
          emptyMessage="You haven't placed any orders yet"
          onRetry={() => ordersQuery.refetch()}
        >
          {ordersQuery.data && ordersQuery.data.length > 0 && (
            <div className="space-y-4">
              {ordersQuery.data.map((order) => (
                <Card key={order.id.toString()} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <Package className="h-6 w-6 text-primary" />
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold">Order #{order.id.toString()}</p>
                          <p className="text-sm text-muted-foreground">
                            {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                          </p>
                          <p className="font-bold text-primary">
                            ₹{Number(order.totalAmount).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={getStatusVariant(order.status.toString())}>
                          {order.status.toString()}
                        </Badge>
                        <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {ordersQuery.data && ordersQuery.data.length === 0 && (
            <div className="text-center py-12">
              <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-xl font-semibold mb-2">No orders yet</p>
              <p className="text-muted-foreground mb-6">Start shopping to place your first order</p>
              <Button onClick={() => window.location.href = '/products'}>
                Browse Products
              </Button>
            </div>
          )}
        </QueryState>

        <OrderDetailsDialog
          order={selectedOrder}
          open={!!selectedOrder}
          onOpenChange={(open) => !open && setSelectedOrder(null)}
        />
      </div>
    </RequireAuth>
  );
}
