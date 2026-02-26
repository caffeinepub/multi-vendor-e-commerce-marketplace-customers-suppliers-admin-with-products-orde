import { Badge } from '@/components/ui/badge';
import type { OrderStatus } from '../../backend';

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const getStatusDisplay = () => {
    switch (status.__kind__) {
      case 'pending':
        return { label: 'Pending', variant: 'secondary' as const };
      case 'accepted':
        return { label: 'Accepted', variant: 'default' as const };
      case 'preparing':
        return { label: 'Preparing', variant: 'default' as const };
      case 'shipped':
        return { label: 'Shipped', variant: 'default' as const };
      case 'delivered':
        return { label: 'Delivered', variant: 'default' as const };
      case 'cancelled':
        return { label: 'Cancelled', variant: 'destructive' as const };
      case 'disputed':
        return { label: 'Disputed', variant: 'destructive' as const };
    }
  };

  const { label, variant } = getStatusDisplay();

  return <Badge variant={variant}>{label}</Badge>;
}
