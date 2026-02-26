import { useGetTransactionSummary } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import RequireAdmin from '../../components/auth/RequireAdmin';

export default function TransactionsPage() {
  const { data: summary } = useGetTransactionSummary();

  return (
    <RequireAdmin>
      <div className="container space-y-8 px-4 py-8">
        <div>
          <h1 className="text-3xl font-bold">Transactions</h1>
          <p className="mt-2 text-muted-foreground">View transaction history and commissions</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Total Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{summary?.totalOrders.toString() || '0'}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${Number(summary?.totalRevenue || 0).toFixed(2)}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total Commission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${Number(summary?.totalCommission || 0).toFixed(2)}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </RequireAdmin>
  );
}
