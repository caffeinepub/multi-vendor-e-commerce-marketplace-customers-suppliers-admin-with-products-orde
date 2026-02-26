import { useParams } from '@tanstack/react-router';
import { useGetShop, useGetAllProducts, useGetShopReviews, useAddShopReview } from '../../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import { Store, MapPin, Phone } from 'lucide-react';
import ProductCard from '../../components/products/ProductCard';
import ReviewList from '../../components/reviews/ReviewList';
import ReviewFormDialog from '../../components/reviews/ReviewFormDialog';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useCartStore } from '../../state/cartStore';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
import { ProductStatus } from '../../backend';

export default function ShopDetailPage() {
  const { shopId } = useParams({ from: '/shop/$shopId' });
  const { identity } = useInternetIdentity();
  const { data: shop, isLoading } = useGetShop(BigInt(shopId));
  const { data: allProducts = [] } = useGetAllProducts();
  const { data: reviews = [] } = useGetShopReviews(BigInt(shopId));
  const addShopReview = useAddShopReview();
  const addItem = useCartStore((state) => state.addItem);

  if (isLoading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-muted-foreground">Shop not found</p>
      </div>
    );
  }

  const shopProducts = allProducts.filter(
    (p) => p.shopId === shop.id && p.status === ProductStatus.active
  );

  const handleAddToCart = (product: any) => {
    const imageUrl = product.images.length > 0 ? product.images[0].getDirectURL() : undefined;
    addItem({
      productId: product.id,
      shopId: product.shopId,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: imageUrl,
    });
    toast.success('Added to cart!');
  };

  const handleReviewSubmit = async (rating: number, comment: string) => {
    await addShopReview.mutateAsync({
      shopId: shop.id,
      rating: BigInt(rating),
      comment,
    });
  };

  return (
    <div className="container space-y-8 px-4 py-8">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            {shop.logo ? (
              <img
                src={shop.logo.getDirectURL()}
                alt={shop.name}
                className="h-32 w-32 rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-lg bg-muted">
                <Store className="h-16 w-16 text-muted-foreground" />
              </div>
            )}
            <div className="flex-1 space-y-4">
              <div>
                <h1 className="text-3xl font-bold">{shop.name}</h1>
                <p className="mt-2 text-muted-foreground">{shop.description}</p>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {shop.location}
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  {shop.contact}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-bold">Products</h2>
        {shopProducts.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shopProducts.map((product) => (
              <ProductCard
                key={product.id.toString()}
                product={product}
                onAddToCart={() => handleAddToCart(product)}
              />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-center text-muted-foreground">
            No products available from this shop
          </p>
        )}
      </div>

      <Separator />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Shop Reviews</h2>
          {identity && (
            <ReviewFormDialog
              title="Review this Shop"
              onSubmit={handleReviewSubmit}
            />
          )}
        </div>
        <ReviewList reviews={reviews} />
      </div>
    </div>
  );
}
