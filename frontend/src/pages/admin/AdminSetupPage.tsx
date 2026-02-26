import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useAdminExists, useBootstrapFirstAdmin } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ShieldCheck, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import RequireAuth from '../../components/auth/RequireAuth';

export default function AdminSetupPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: adminExists, isLoading: checkingAdmin } = useAdminExists();
  const bootstrapMutation = useBootstrapFirstAdmin();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const currentPrincipal = identity?.getPrincipal().toString();

  const handleBootstrap = async () => {
    if (!identity) {
      setError('Please sign in first');
      return;
    }

    setError(null);
    setSuccess(false);

    try {
      await bootstrapMutation.mutateAsync(identity.getPrincipal());
      setSuccess(true);
      
      // Navigate to admin dashboard after a short delay
      setTimeout(() => {
        navigate({ to: '/admin' });
      }, 1500);
    } catch (err: any) {
      console.error('Bootstrap error:', err);
      if (err.message?.includes('Admin already exists')) {
        setError('An admin has already been set up. Only one admin can be bootstrapped.');
      } else {
        setError(err.message || 'Failed to bootstrap admin. Please try again.');
      }
    }
  };

  return (
    <RequireAuth message="Please sign in to set up an admin account">
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-2xl">
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <ShieldCheck className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Admin Setup</CardTitle>
              <CardDescription>
                Bootstrap the first admin account for LeeMarket
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {checkingAdmin ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : adminExists ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    An admin account has already been set up for this system. 
                    Only one admin can be bootstrapped. If you need admin access, 
                    please contact the existing administrator.
                  </AlertDescription>
                </Alert>
              ) : (
                <>
                  <div className="space-y-4">
                    <div>
                      <h3 className="mb-2 font-semibold">Current Principal</h3>
                      <div className="rounded-lg bg-muted p-3">
                        <code className="break-all text-sm">{currentPrincipal}</code>
                      </div>
                    </div>

                    <Alert>
                      <AlertDescription>
                        This action will grant admin privileges to your current account. 
                        As an admin, you will have full access to manage users, shops, 
                        orders, disputes, and system settings.
                      </AlertDescription>
                    </Alert>
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {success && (
                    <Alert className="border-green-200 bg-green-50 text-green-900">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <AlertDescription>
                        Admin account successfully created! Redirecting to admin dashboard...
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button
                    onClick={handleBootstrap}
                    disabled={bootstrapMutation.isPending || success}
                    className="w-full"
                    size="lg"
                  >
                    {bootstrapMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Setting up admin...
                      </>
                    ) : success ? (
                      <>
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Admin Created
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Bootstrap Admin Account
                      </>
                    )}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </RequireAuth>
  );
}
