import { useGetAllShops } from '../../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import RequireAdmin from '../../components/auth/RequireAdmin';

export default function OrdersAdminPage() {
  const { data: shops = [] } = useGetAllShops();

  return (
    <RequireAdmin>
      <div className="container space-y-8 px-4 py-8">
        <div>
          <h1 className="text-3xl font-bold">Orders Management</h1>
          <p className="mt-2 text-muted-foreground">Monitor all marketplace orders</p>
        </div>

        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <p>Order management interface</p>
            <p className="mt-2 text-sm">View and manage orders across all shops</p>
          </CardContent>
        </Card>
      </div>
    </RequireAdmin>
  );
}
