import { useState } from 'react';
import { useGetCommissionRate, useSetCommissionRate } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import RequireAdmin from '../../components/auth/RequireAdmin';

export default function CommissionSettingsPage() {
  const { data: currentRate } = useGetCommissionRate();
  const setCommissionRate = useSetCommissionRate();
  const [rate, setRate] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const rateNum = parseInt(rate);
    if (isNaN(rateNum) || rateNum < 0 || rateNum > 100) {
      toast.error('Please enter a valid rate between 0 and 100');
      return;
    }

    try {
      await setCommissionRate.mutateAsync(BigInt(rateNum));
      toast.success('Commission rate updated');
      setRate('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update commission rate');
    }
  };

  return (
    <RequireAdmin>
      <div className="container max-w-2xl space-y-8 px-4 py-8">
        <div>
          <h1 className="text-3xl font-bold">Commission Settings</h1>
          <p className="mt-2 text-muted-foreground">Configure marketplace commission rates</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Current Commission Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{currentRate?.toString() || '0'}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Update Commission Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="rate">New Rate (%)</Label>
                <Input
                  id="rate"
                  type="number"
                  min="0"
                  max="100"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  placeholder="Enter rate (0-100)"
                  required
                />
              </div>
              <Button type="submit" disabled={setCommissionRate.isPending}>
                {setCommissionRate.isPending ? 'Updating...' : 'Update Rate'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </RequireAdmin>
  );
}
