import { useGetAllShops } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';
import { Store, MapPin } from 'lucide-react';

export default function ShopsListPage() {
  const { data: shops = [], isLoading } = useGetAllShops();

  const approvedShops = shops.filter(shop => shop.status.__kind__ === 'approved');

  return (
    <div className="container space-y-8 px-4 py-8">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold">All Shops</h1>
        <p className="text-lg text-muted-foreground">
          Browse our marketplace of verified suppliers
        </p>
      </div>

      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="text-muted-foreground">Loading shops...</p>
        </div>
      ) : approvedShops.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center">
          <Store className="h-16 w-16 text-muted-foreground" />
          <h2 className="mt-4 text-2xl font-semibold">No shops available</h2>
          <p className="mt-2 text-muted-foreground">Check back later for new suppliers</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {approvedShops.map((shop) => (
            <Card key={shop.id.toString()} className="overflow-hidden transition-shadow hover:shadow-lg">
              <CardHeader className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {shop.logo ? (
                      <img
                        src={shop.logo.getDirectURL()}
                        alt={shop.name}
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <Store className="h-6 w-6 text-primary" />
                      </div>
                    )}
                    <div>
                      <CardTitle className="text-lg">{shop.name}</CardTitle>
                      <Badge variant="secondary" className="mt-1">
                        Verified
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {shop.description}
                </p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span className="line-clamp-1">{shop.location}</span>
                </div>
                <Button asChild className="w-full">
                  <Link to="/shop/$shopId" params={{ shopId: shop.id.toString() }}>
                    Visit Shop
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
