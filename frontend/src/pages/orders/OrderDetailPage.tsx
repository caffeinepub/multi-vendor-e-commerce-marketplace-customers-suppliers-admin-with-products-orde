import { useParams } from '@tanstack/react-router';
import { useGetOrder, useGetShop, useCreateDispute } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import OrderStatusBadge from '../../components/orders/OrderStatusBadge';
import PaymentStatusBadge from '../../components/payments/PaymentStatusBadge';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import RequireAuth from '../../components/auth/RequireAuth';

export default function OrderDetailPage() {
  const { orderId } = useParams({ from: '/order/$orderId' });
  const { data: order, isLoading } = useGetOrder(BigInt(orderId));
  const { data: shop } = useGetShop(order?.shopId);
  const createDispute = useCreateDispute();
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeDialogOpen, setDisputeDialogOpen] = useState(false);

  const handleCreateDispute = async () => {
    if (!order || !disputeReason.trim()) {
      toast.error('Please provide a reason for the dispute');
      return;
    }

    try {
      await createDispute.mutateAsync({
        orderId: order.id,
        reason: disputeReason.trim(),
      });
      toast.success('Dispute created successfully');
      setDisputeDialogOpen(false);
      setDisputeReason('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create dispute');
    }
  };

  if (isLoading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-muted-foreground">Order not found</p>
      </div>
    );
  }

  const canDispute = order.orderStatus.__kind__ !== 'disputed' && order.orderStatus.__kind__ !== 'cancelled';

  return (
    <RequireAuth>
      <div className="container space-y-8 px-4 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Order #{order.id.toString()}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Placed on {new Date(Number(order.placedAt) / 1000000).toLocaleDateString()}
            </p>
          </div>
          {canDispute && (
            <Dialog open={disputeDialogOpen} onOpenChange={setDisputeDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <AlertCircle className="mr-2 h-4 w-4" />
                  Report Issue
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Report an Issue</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reason">Describe the issue</Label>
                    <Textarea
                      id="reason"
                      value={disputeReason}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      placeholder="Please describe the problem with your order..."
                      rows={4}
                    />
                  </div>
                  <Button
                    onClick={handleCreateDispute}
                    disabled={createDispute.isPending}
                    className="w-full"
                  >
                    {createDispute.isPending ? 'Submitting...' : 'Submit Report'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Order Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <OrderStatusBadge status={order.orderStatus} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.products.map((item, index) => (
                    <div key={index} className="flex justify-between">
                      <div>
                        <p className="font-medium">Product #{item.productId.toString()}</p>
                        <p className="text-sm text-muted-foreground">Quantity: {item.quantity.toString()}</p>
                      </div>
                      <p className="font-semibold">${Number(item.price).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Shipping Details</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm">{order.shippingDetails}</p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${Number(order.totalAmount).toFixed(2)}</span>
                  </div>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">${Number(order.totalAmount).toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>

            {shop && (
              <Card>
                <CardHeader>
                  <CardTitle>Shop</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-semibold">{shop.name}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{shop.contact}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
