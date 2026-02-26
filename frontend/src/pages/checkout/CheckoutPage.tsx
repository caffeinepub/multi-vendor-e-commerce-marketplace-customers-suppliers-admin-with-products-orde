import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCartStore } from '../../state/cartStore';
import { usePlaceOrder } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import PaymentMethodSelector from '../../components/payments/PaymentMethodSelector';
import { toast } from 'sonner';
import RequireAuth from '../../components/auth/RequireAuth';
import type { PaymentMethod } from '../../backend';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, getTotal, getShopId, clearCart } = useCartStore();
  const placeOrder = usePlaceOrder();
  const [shippingDetails, setShippingDetails] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);

  const total = Number(getTotal());
  const shopId = getShopId();

  const handlePlaceOrder = async () => {
    if (!shopId) {
      toast.error('Cart is empty');
      return;
    }

    if (!shippingDetails.trim()) {
      toast.error('Please enter shipping details');
      return;
    }

    if (!paymentMethod) {
      toast.error('Please select a payment method');
      return;
    }

    try {
      const orderId = await placeOrder.mutateAsync({
        shopId,
        products: items.map((item) => ({
          productId: item.productId,
          quantity: BigInt(item.quantity),
          price: item.price,
        })),
        paymentMethod,
        shippingDetails: shippingDetails.trim(),
      });

      clearCart();
      toast.success('Order placed successfully!');
      navigate({ to: '/order/$orderId', params: { orderId: orderId.toString() } });
    } catch (error: any) {
      toast.error(error.message || 'Failed to place order');
    }
  };

  if (items.length === 0) {
    return (
      <div className="container flex min-h-[60vh] flex-col items-center justify-center px-4 py-12">
        <h2 className="text-2xl font-bold">Your cart is empty</h2>
        <Button onClick={() => navigate({ to: '/' })} className="mt-6">
          Browse Products
        </Button>
      </div>
    );
  }

  return (
    <RequireAuth message="Please sign in to complete your order">
      <div className="container space-y-8 px-4 py-8">
        <h1 className="text-3xl font-bold">Checkout</h1>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Shipping Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor="shipping">Delivery Address & Contact Information</Label>
                  <Textarea
                    id="shipping"
                    value={shippingDetails}
                    onChange={(e) => setShippingDetails(e.target.value)}
                    placeholder="Enter your full address, phone number, and any delivery instructions..."
                    rows={4}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.productId.toString()} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {item.name} x {item.quantity}
                      </span>
                      <span>${(Number(item.price) * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary">${total.toFixed(2)}</span>
                  </div>
                </div>
                <Button
                  onClick={handlePlaceOrder}
                  disabled={placeOrder.isPending}
                  className="w-full"
                  size="lg"
                >
                  {placeOrder.isPending ? 'Placing Order...' : 'Place Order'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
