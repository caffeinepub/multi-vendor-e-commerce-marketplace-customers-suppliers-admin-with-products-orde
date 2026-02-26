import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useRegisterShop } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import RequireAuth from '../../components/auth/RequireAuth';

export default function SupplierOnboardingPage() {
  const navigate = useNavigate();
  const registerShop = useRegisterShop();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [location, setLocation] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !description.trim() || !contact.trim() || !location.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await registerShop.mutateAsync({
        name: name.trim(),
        description: description.trim(),
        contact: contact.trim(),
        location: location.trim(),
      });
      toast.success('Shop registered successfully! Awaiting admin approval.');
      navigate({ to: '/supplier' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to register shop');
    }
  };

  return (
    <RequireAuth>
      <div className="container max-w-2xl space-y-8 px-4 py-8">
        <div>
          <h1 className="text-3xl font-bold">Create Your Shop</h1>
          <p className="mt-2 text-muted-foreground">
            Fill in the details below to register your shop
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Shop Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Shop Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Amazing Shop"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell customers about your shop..."
                  rows={4}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact">Contact Information</Label>
                <Input
                  id="contact"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Phone number or email"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, Country"
                  required
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={registerShop.isPending} className="flex-1">
                  {registerShop.isPending ? 'Registering...' : 'Register Shop'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate({ to: '/supplier' })}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </RequireAuth>
  );
}
