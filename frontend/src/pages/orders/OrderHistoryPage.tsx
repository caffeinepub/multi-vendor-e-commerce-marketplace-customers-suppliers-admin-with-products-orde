import { useGetMyOrders } from '../../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';
import OrderStatusBadge from '../../components/orders/OrderStatusBadge';
import PaymentStatusBadge from '../../components/payments/PaymentStatusBadge';
import RequireAuth from '../../components/auth/RequireAuth';

export default function OrderHistoryPage() {
  const { data: orders = [], isLoading } = useGetMyOrders();

  return (
    <RequireAuth message="Please sign in to view your orders">
      <div className="container space-y-8 px-4 py-8">
        <div>
          <h1 className="text-3xl font-bold">My Orders</h1>
          <p className="mt-2 text-muted-foreground">{orders.length} orders</p>
        </div>

        {isLoading ? (
          <p className="text-center text-muted-foreground">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center">
            <p className="text-muted-foreground">No orders yet</p>
            <Button asChild className="mt-4">
              <Link to="/">Start Shopping</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id.toString()}>
                <CardContent className="p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">Order #{order.id.toString()}</span>
                        <OrderStatusBadge status={order.orderStatus} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {new Date(Number(order.placedAt) / 1000000).toLocaleDateString()}
                      </p>
                      <p className="text-lg font-bold text-primary">
                        ${Number(order.totalAmount).toFixed(2)}
                      </p>
                    </div>
                    <Button asChild variant="outline">
                      <Link to="/order/$orderId" params={{ orderId: order.id.toString() }}>
                        View Details
                      </Link>
                    </Button>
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
