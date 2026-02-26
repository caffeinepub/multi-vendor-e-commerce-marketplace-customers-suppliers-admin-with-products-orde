import { useGetMyShops, useIsCallerApproved, useRequestApproval } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';
import { Store, Package, Plus, AlertCircle } from 'lucide-react';
import ShopStatusBadge from '../../components/shops/ShopStatusBadge';
import RequireAuth from '../../components/auth/RequireAuth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';

export default function SupplierDashboardPage() {
  const { data: shops = [], isLoading } = useGetMyShops();
  const { data: isApproved } = useIsCallerApproved();
  const requestApproval = useRequestApproval();

  const handleRequestApproval = async () => {
    try {
      await requestApproval.mutateAsync();
      toast.success('Approval request submitted!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to request approval');
    }
  };

  return (
    <RequireAuth message="Please sign in to access the supplier dashboard">
      <div className="container space-y-8 px-4 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Supplier Dashboard</h1>
            <p className="mt-2 text-muted-foreground">Manage your shops and products</p>
          </div>
          {isApproved && (
            <Button asChild>
              <Link to="/supplier/onboarding">
                <Plus className="mr-2 h-4 w-4" />
                Create Shop
              </Link>
            </Button>
          )}
        </div>

        {!isApproved && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Approval Required</AlertTitle>
            <AlertDescription className="mt-2 space-y-2">
              <p>You need to be approved as a supplier before you can create shops.</p>
              <Button onClick={handleRequestApproval} disabled={requestApproval.isPending} size="sm">
                {requestApproval.isPending ? 'Requesting...' : 'Request Approval'}
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <p className="text-center text-muted-foreground">Loading shops...</p>
        ) : shops.length === 0 ? (
          <Card>
            <CardContent className="flex min-h-[40vh] flex-col items-center justify-center p-12">
              <Store className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No shops yet</h3>
              <p className="mt-2 text-center text-sm text-muted-foreground">
                {isApproved
                  ? 'Create your first shop to start selling'
                  : 'Request approval to start creating shops'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {shops.map((shop) => (
              <Card key={shop.id.toString()}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{shop.name}</CardTitle>
                    <ShopStatusBadge status={shop.status} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground line-clamp-2">{shop.description}</p>
                  <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm" className="flex-1">
                      <Link to="/supplier/products/$shopId" params={{ shopId: shop.id.toString() }}>
                        <Package className="mr-2 h-4 w-4" />
                        Products
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm" className="flex-1">
                      <Link to="/supplier/orders/$shopId" params={{ shopId: shop.id.toString() }}>
                        Orders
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
