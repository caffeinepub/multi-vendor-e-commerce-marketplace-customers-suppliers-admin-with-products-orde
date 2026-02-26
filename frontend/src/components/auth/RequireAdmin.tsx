import { ReactNode } from 'react';
import { useIsCallerAdmin } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert } from 'lucide-react';
import RequireAuth from './RequireAuth';

interface RequireAdminProps {
  children: ReactNode;
}

export default function RequireAdmin({ children }: RequireAdminProps) {
  const { data: isAdmin, isLoading } = useIsCallerAdmin();

  return (
    <RequireAuth message="Please sign in to access the admin dashboard">
      {isLoading ? (
        <div className="container flex min-h-[60vh] items-center justify-center px-4">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      ) : !isAdmin ? (
        <div className="container flex min-h-[60vh] items-center justify-center px-4 py-12">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                <ShieldAlert className="h-6 w-6 text-destructive" />
              </div>
              <CardTitle>Access Denied</CardTitle>
              <CardDescription>
                You don't have permission to access this area. Admin privileges are required.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      ) : (
        <>{children}</>
      )}
    </RequireAuth>
  );
}
