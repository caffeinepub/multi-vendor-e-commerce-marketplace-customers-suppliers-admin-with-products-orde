import { useGetAllDisputes, useResolveDispute } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { toast } from 'sonner';
import RequireAdmin from '../../components/auth/RequireAdmin';

export default function DisputesPage() {
  const { data: disputes = [] } = useGetAllDisputes();
  const resolveDispute = useResolveDispute();
  const [resolution, setResolution] = useState('');
  const [selectedDisputeId, setSelectedDisputeId] = useState<bigint | null>(null);

  const handleResolve = async () => {
    if (!selectedDisputeId || !resolution.trim()) {
      toast.error('Please provide a resolution');
      return;
    }

    try {
      await resolveDispute.mutateAsync({
        disputeId: selectedDisputeId,
        resolution: resolution.trim(),
      });
      toast.success('Dispute resolved');
      setResolution('');
      setSelectedDisputeId(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to resolve dispute');
    }
  };

  const openDisputes = disputes.filter((d) => d.status.__kind__ === 'open');

  return (
    <RequireAdmin>
      <div className="container space-y-8 px-4 py-8">
        <div>
          <h1 className="text-3xl font-bold">Disputes</h1>
          <p className="mt-2 text-muted-foreground">Handle order disputes and issues</p>
        </div>

        {openDisputes.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center text-muted-foreground">
              No open disputes
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {openDisputes.map((dispute) => (
              <Card key={dispute.id.toString()}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Dispute #{dispute.id.toString()}</CardTitle>
                    <Badge>Open</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium">Order ID:</p>
                    <p className="text-sm text-muted-foreground">{dispute.orderId.toString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Reason:</p>
                    <p className="text-sm text-muted-foreground">{dispute.reason}</p>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button onClick={() => setSelectedDisputeId(dispute.id)}>
                        Resolve Dispute
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Resolve Dispute</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="resolution">Resolution Notes</Label>
                          <Textarea
                            id="resolution"
                            value={resolution}
                            onChange={(e) => setResolution(e.target.value)}
                            placeholder="Describe how this dispute was resolved..."
                            rows={4}
                          />
                        </div>
                        <Button
                          onClick={handleResolve}
                          disabled={resolveDispute.isPending}
                          className="w-full"
                        >
                          {resolveDispute.isPending ? 'Resolving...' : 'Resolve'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </RequireAdmin>
  );
}
