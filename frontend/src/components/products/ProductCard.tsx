import { Link } from '@tanstack/react-router';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import type { Product } from '../../backend';

interface ProductCardProps {
  product: Product;
  onAddToCart?: () => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const imageUrl = product.images.length > 0 ? product.images[0].getDirectURL() : null;
  const price = Number(product.price);
  const stock = Number(product.stock);

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <Link to="/product/$productId" params={{ productId: product.id.toString() }}>
        <div className="aspect-square overflow-hidden bg-muted">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.name}
              className="h-full w-full object-cover transition-transform hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No image
            </div>
          )}
        </div>
      </Link>
      <CardContent className="p-4">
        <Link to="/product/$productId" params={{ productId: product.id.toString() }}>
          <h3 className="line-clamp-2 font-semibold hover:text-primary">{product.name}</h3>
        </Link>
        <p className="mt-1 text-sm text-muted-foreground line-clamp-1">{product.category}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-bold text-primary">${price.toFixed(2)}</span>
          {stock > 0 ? (
            <Badge variant="secondary">{stock} in stock</Badge>
          ) : (
            <Badge variant="destructive">Out of stock</Badge>
          )}
        </div>
      </CardContent>
      {onAddToCart && stock > 0 && (
        <CardFooter className="p-4 pt-0">
          <Button onClick={onAddToCart} className="w-full" size="sm">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
