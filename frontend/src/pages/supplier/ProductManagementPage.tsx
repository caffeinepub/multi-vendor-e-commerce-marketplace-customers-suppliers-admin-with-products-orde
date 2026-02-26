import { useState } from 'react';
import { useParams } from '@tanstack/react-router';
import { useGetAllProducts, useGetShop, useCreateProduct, useUpdateProduct, useAddProductImage } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Upload } from 'lucide-react';
import { toast } from 'sonner';
import RequireAuth from '../../components/auth/RequireAuth';
import { ExternalBlob, ProductStatus } from '../../backend';

export default function ProductManagementPage() {
  const { shopId } = useParams({ from: '/supplier/products/$shopId' });
  const { data: shop } = useGetShop(BigInt(shopId));
  const { data: allProducts = [] } = useGetAllProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const addProductImage = useAddProductImage();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');

  const shopProducts = allProducts.filter((p) => p.shopId === BigInt(shopId));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !description.trim() || !category.trim() || !price || !stock) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await createProduct.mutateAsync({
        shopId: BigInt(shopId),
        name: name.trim(),
        description: description.trim(),
        category: category.trim(),
        price: BigInt(Math.round(parseFloat(price) * 100)),
        stock: BigInt(stock),
      });
      toast.success('Product created successfully!');
      setDialogOpen(false);
      setName('');
      setDescription('');
      setCategory('');
      setPrice('');
      setStock('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create product');
    }
  };

  const handleToggleStatus = async (productId: bigint, currentStatus: ProductStatus) => {
    try {
      const newStatus = currentStatus === ProductStatus.active ? ProductStatus.inactive : ProductStatus.active;
      await updateProduct.mutateAsync({
        productId,
        updates: { status: newStatus },
      });
      toast.success('Product status updated');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  return (
    <RequireAuth>
      <div className="container space-y-8 px-4 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Product Management</h1>
            {shop && <p className="mt-2 text-muted-foreground">{shop.name}</p>}
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Product</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Price ($)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock Quantity</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" disabled={createProduct.isPending} className="w-full">
                  {createProduct.isPending ? 'Creating...' : 'Create Product'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {shopProducts.length === 0 ? (
          <Card>
            <CardContent className="flex min-h-[40vh] flex-col items-center justify-center p-12">
              <p className="text-muted-foreground">No products yet. Add your first product to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {shopProducts.map((product) => (
              <Card key={product.id.toString()}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{product.name}</CardTitle>
                    <Badge variant={product.status === ProductStatus.active ? 'default' : 'secondary'}>
                      {product.status === ProductStatus.active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold">${(Number(product.price) / 100).toFixed(2)}</span>
                    <span className="text-muted-foreground">Stock: {product.stock.toString()}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => handleToggleStatus(product.id, product.status)}
                  >
                    {product.status === ProductStatus.active ? 'Deactivate' : 'Activate'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </RequireAuth>
  );
}
