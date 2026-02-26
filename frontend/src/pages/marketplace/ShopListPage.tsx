import { useGetAllShops } from '../../hooks/useQueries';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';
import ShopStatusBadge from '../../components/shops/ShopStatusBadge';
import { Store } from 'lucide-react';

export default function ShopListPage() {
  const { data: shops = [], isLoading } = useGetAllShops();

  if (isLoading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-muted-foreground">Loading shops...</p>
      </div>
    );
  }

  const approvedShops = shops.filter((s) => s.status.__kind__ === 'approved');

  return (
    <div className="container space-y-8 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold">All Shops</h1>
        <p className="mt-2 text-muted-foreground">
          Browse our trusted local suppliers
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {approvedShops.map((shop) => (
          <Card key={shop.id.toString()} className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                {shop.logo ? (
                  <img
                    src={shop.logo.getDirectURL()}
                    alt={shop.name}
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted">
                    <Store className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="font-semibold">{shop.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {shop.description}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">{shop.location}</p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="p-4 pt-0">
              <Button asChild className="w-full" variant="outline">
                <Link to="/shop/$shopId" params={{ shopId: shop.id.toString() }}>
                  View Shop
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {approvedShops.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">
          No shops available yet
        </p>
      )}
    </div>
  );
}
