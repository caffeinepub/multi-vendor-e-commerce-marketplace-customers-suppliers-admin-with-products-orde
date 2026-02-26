import { Badge } from '@/components/ui/badge';
import type { ShopStatus } from '../../backend';

interface ShopStatusBadgeProps {
  status: ShopStatus;
}

export default function ShopStatusBadge({ status }: ShopStatusBadgeProps) {
  const getStatusDisplay = () => {
    switch (status.__kind__) {
      case 'pending':
        return { label: 'Pending', variant: 'secondary' as const };
      case 'approved':
        return { label: 'Approved', variant: 'default' as const };
      case 'rejected':
        return { label: 'Rejected', variant: 'destructive' as const };
      case 'deactivated':
        return { label: 'Deactivated', variant: 'outline' as const };
    }
  };

  const { label, variant } = getStatusDisplay();

  return <Badge variant={variant}>{label}</Badge>;
}
