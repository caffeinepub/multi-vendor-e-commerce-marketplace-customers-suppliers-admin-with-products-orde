import { useState } from 'react';
import { useGetAllProducts } from '../../hooks/useQueries';
import ProductCard from '../../components/products/ProductCard';
import SearchFilters from '../../components/marketplace/SearchFilters';
import EmptyResults from '../../components/empty/EmptyResults';
import { useCartStore } from '../../state/cartStore';
import { toast } from 'sonner';
import { ProductStatus } from '../../backend';

export default function ProductListPage() {
  const { data: products = [], isLoading } = useGetAllProducts();
  const addItem = useCartStore((state) => state.addItem);
  const [filteredProducts, setFilteredProducts] = useState(products);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<any>({});

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    applyFilters(term, filters);
  };

  const handleFilter = (newFilters: any) => {
    setFilters(newFilters);
    applyFilters(searchTerm, newFilters);
  };

  const applyFilters = (term: string, filterObj: any) => {
    let filtered = products.filter((p) => p.status === ProductStatus.active);

    if (term) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(term.toLowerCase()) ||
          p.description.toLowerCase().includes(term.toLowerCase())
      );
    }

    if (filterObj.category) {
      filtered = filtered.filter((p) => p.category === filterObj.category);
    }

    if (filterObj.minPrice !== undefined) {
      filtered = filtered.filter((p) => Number(p.price) >= filterObj.minPrice);
    }

    if (filterObj.maxPrice !== undefined) {
      filtered = filtered.filter((p) => Number(p.price) <= filterObj.maxPrice);
    }

    setFilteredProducts(filtered);
  };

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

  if (isLoading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-muted-foreground">Loading products...</p>
      </div>
    );
  }

  const displayProducts = searchTerm || Object.keys(filters).length > 0 ? filteredProducts : products.filter((p) => p.status === ProductStatus.active);

  return (
    <div className="container space-y-8 px-4 py-8">
      <div className="relative overflow-hidden rounded-xl">
        <img
          src="/assets/generated/market-hero.dim_1600x900.png"
          alt="Marketplace"
          className="h-48 w-full object-cover md:h-64"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h1 className="text-3xl font-bold text-foreground md:text-4xl">
            Discover Local Products
          </h1>
          <p className="mt-2 text-foreground/90">
            Shop from trusted local suppliers
          </p>
        </div>
      </div>

      <SearchFilters onSearch={handleSearch} onFilter={handleFilter} />

      {displayProducts.length === 0 ? (
        <EmptyResults />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {displayProducts.map((product) => (
            <ProductCard
              key={product.id.toString()}
              product={product}
              onAddToCart={() => handleAddToCart(product)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
