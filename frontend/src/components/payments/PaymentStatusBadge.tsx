import { Badge } from '@/components/ui/badge';
import type { PaymentStatus } from '../../backend';

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
}

export default function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  const getStatusDisplay = () => {
    switch (status.__kind__) {
      case 'pending':
        return { label: 'Payment Pending', variant: 'secondary' as const };
      case 'paid':
        return { label: 'Paid', variant: 'default' as const };
      case 'failed':
        return { label: 'Payment Failed', variant: 'destructive' as const };
      case 'refunded':
        return { label: 'Refunded', variant: 'outline' as const };
    }
  };

  const { label, variant } = getStatusDisplay();

  return <Badge variant={variant}>{label}</Badge>;
}
