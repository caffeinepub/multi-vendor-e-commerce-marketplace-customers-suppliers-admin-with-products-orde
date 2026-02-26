import { useListApprovals, useSetApproval, useGetAllShops, useApproveShop, useRejectShop } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import RequireAdmin from '../../components/auth/RequireAdmin';
import { ApprovalStatus } from '../../backend';
import { Principal } from '@dfinity/principal';

export default function SupplierApprovalsPage() {
  const { data: approvals = [] } = useListApprovals();
  const { data: shops = [] } = useGetAllShops();
  const setApproval = useSetApproval();
  const approveShop = useApproveShop();
  const rejectShop = useRejectShop();

  const handleUserApproval = async (userPrincipal: Principal, status: ApprovalStatus) => {
    try {
      await setApproval.mutateAsync({ user: userPrincipal, status });
      toast.success(`User ${status === ApprovalStatus.approved ? 'approved' : 'rejected'}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update approval');
    }
  };

  const handleShopApproval = async (shopId: bigint) => {
    try {
      await approveShop.mutateAsync(shopId);
      toast.success('Shop approved');
    } catch (error: any) {
      toast.error(error.message || 'Failed to approve shop');
    }
  };

  const handleShopRejection = async (shopId: bigint) => {
    try {
      await rejectShop.mutateAsync({ shopId, reason: 'Does not meet requirements' });
      toast.success('Shop rejected');
    } catch (error: any) {
      toast.error(error.message || 'Failed to reject shop');
    }
  };

  const pendingShops = shops.filter((s) => s.status.__kind__ === 'pending');

  return (
    <RequireAdmin>
      <div className="container space-y-8 px-4 py-8">
        <div>
          <h1 className="text-3xl font-bold">Supplier Approvals</h1>
          <p className="mt-2 text-muted-foreground">Review and approve suppliers and shops</p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">User Approval Requests</h2>
          {approvals.filter((a) => a.status === ApprovalStatus.pending).length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center text-muted-foreground">
                No pending user approvals
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {approvals
                .filter((a) => a.status === ApprovalStatus.pending)
                .map((approval) => (
                  <Card key={approval.principal.toString()}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-mono text-sm">{approval.principal.toString()}</p>
                          <Badge variant="secondary" className="mt-2">
                            {approval.status}
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleUserApproval(approval.principal, ApprovalStatus.approved)}
                            disabled={setApproval.isPending}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => handleUserApproval(approval.principal, ApprovalStatus.rejected)}
                            disabled={setApproval.isPending}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">Pending Shops</h2>
          {pendingShops.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center text-muted-foreground">
                No pending shop approvals
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingShops.map((shop) => (
                <Card key={shop.id.toString()}>
                  <CardHeader>
                    <CardTitle>{shop.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{shop.description}</p>
                    <div className="text-sm">
                      <p><strong>Contact:</strong> {shop.contact}</p>
                      <p><strong>Location:</strong> {shop.location}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleShopApproval(shop.id)}
                        disabled={approveShop.isPending || rejectShop.isPending}
                      >
                        Approve Shop
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleShopRejection(shop.id)}
                        disabled={approveShop.isPending || rejectShop.isPending}
                      >
                        Reject Shop
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </RequireAdmin>
  );
}
