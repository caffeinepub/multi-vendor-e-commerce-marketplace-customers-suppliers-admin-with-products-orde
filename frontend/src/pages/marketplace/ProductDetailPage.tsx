import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProduct, useGetShop, useGetProductReviews, useAddProductReview } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Store, MessageCircle } from 'lucide-react';
import { useCartStore } from '../../state/cartStore';
import { toast } from 'sonner';
import ReviewList from '../../components/reviews/ReviewList';
import ReviewFormDialog from '../../components/reviews/ReviewFormDialog';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';

export default function ProductDetailPage() {
  const { productId } = useParams({ from: '/product/$productId' });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: product, isLoading } = useGetProduct(BigInt(productId));
  const { data: shop } = useGetShop(product?.shopId);
  const { data: reviews = [] } = useGetProductReviews(product?.id);
  const addProductReview = useAddProductReview();
  const addItem = useCartStore((state) => state.addItem);

  if (isLoading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-muted-foreground">Product not found</p>
      </div>
    );
  }

  const price = Number(product.price);
  const stock = Number(product.stock);

  const handleAddToCart = () => {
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
    await addProductReview.mutateAsync({
      productId: product.id,
      rating: BigInt(rating),
      comment,
    });
  };

  return (
    <div className="container space-y-8 px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          {product.images.length > 0 ? (
            <Carousel className="w-full">
              <CarouselContent>
                {product.images.map((image, index) => (
                  <CarouselItem key={index}>
                    <div className="aspect-square overflow-hidden rounded-lg bg-muted">
                      <img
                        src={image.getDirectURL()}
                        alt={`${product.name} ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              {product.images.length > 1 && (
                <>
                  <CarouselPrevious />
                  <CarouselNext />
                </>
              )}
            </Carousel>
          ) : (
            <div className="aspect-square rounded-lg bg-muted flex items-center justify-center">
              <p className="text-muted-foreground">No image available</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">{product.name}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{product.category}</p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold text-primary">${price.toFixed(2)}</span>
            {stock > 0 ? (
              <Badge variant="secondary">{stock} in stock</Badge>
            ) : (
              <Badge variant="destructive">Out of stock</Badge>
            )}
          </div>

          <Separator />

          <div>
            <h2 className="font-semibold">Description</h2>
            <p className="mt-2 text-sm text-muted-foreground">{product.description}</p>
          </div>

          {shop && (
            <>
              <Separator />
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Sold by</p>
                      <p className="text-lg font-semibold">{shop.name}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate({ to: '/shop/$shopId', params: { shopId: shop.id.toString() } })}
                    >
                      <Store className="mr-2 h-4 w-4" />
                      View Shop
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          <div className="sticky bottom-0 flex gap-2 bg-background py-4">
            <Button
              onClick={handleAddToCart}
              disabled={stock === 0}
              className="flex-1"
              size="lg"
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              Add to Cart
            </Button>
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Reviews</h2>
          {identity && (
            <ReviewFormDialog
              title="Review this Product"
              onSubmit={handleReviewSubmit}
            />
          )}
        </div>
        <ReviewList reviews={reviews} />
      </div>
    </div>
  );
}
