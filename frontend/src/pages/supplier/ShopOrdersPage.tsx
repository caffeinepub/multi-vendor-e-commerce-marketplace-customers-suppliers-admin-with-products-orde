import { useParams } from '@tanstack/react-router';
import { useGetShopOrders, useGetShop, useUpdateOrderStatus } from '../../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import OrderStatusBadge from '../../components/orders/OrderStatusBadge';
import PaymentStatusBadge from '../../components/payments/PaymentStatusBadge';
import { toast } from 'sonner';
import RequireAuth from '../../components/auth/RequireAuth';

export default function ShopOrdersPage() {
  const { shopId } = useParams({ from: '/supplier/orders/$shopId' });
  const { data: shop } = useGetShop(BigInt(shopId));
  const { data: orders = [], isLoading } = useGetShopOrders(BigInt(shopId));
  const updateOrderStatus = useUpdateOrderStatus();

  const handleStatusUpdate = async (orderId: bigint, newStatus: string) => {
    try {
      let statusValue: any;
      switch (newStatus) {
        case 'accepted':
          statusValue = { __kind__: 'accepted', accepted: null };
          break;
        case 'preparing':
          statusValue = { __kind__: 'preparing', preparing: null };
          break;
        case 'shipped':
          statusValue = { __kind__: 'shipped', shipped: null };
          break;
        case 'delivered':
          statusValue = { __kind__: 'delivered', delivered: null };
          break;
        default:
          return;
      }

      await updateOrderStatus.mutateAsync({ orderId, newStatus: statusValue });
      toast.success('Order status updated');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  return (
    <RequireAuth>
      <div className="container space-y-8 px-4 py-8">
        <div>
          <h1 className="text-3xl font-bold">Shop Orders</h1>
          {shop && <p className="mt-2 text-muted-foreground">{shop.name}</p>}
        </div>

        {isLoading ? (
          <p className="text-center text-muted-foreground">Loading orders...</p>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="flex min-h-[40vh] flex-col items-center justify-center p-12">
              <p className="text-muted-foreground">No orders yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id.toString()}>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-semibold">Order #{order.id.toString()}</span>
                        <p className="text-sm text-muted-foreground">
                          {new Date(Number(order.placedAt) / 1000000).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <OrderStatusBadge status={order.orderStatus} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold">${Number(order.totalAmount).toFixed(2)}</span>
                      <Select
                        onValueChange={(value) => handleStatusUpdate(order.id, value)}
                        disabled={updateOrderStatus.isPending}
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Update status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="accepted">Accept</SelectItem>
                          <SelectItem value="preparing">Preparing</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </RequireAuth>
  );
}
