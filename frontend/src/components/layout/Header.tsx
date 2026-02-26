import { Link, useNavigate } from '@tanstack/react-router';
import { ShoppingCart, Store, Package, User, Menu, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import LoginButton from '../auth/LoginButton';
import { useCartStore } from '../../state/cartStore';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useIsCallerAdmin, useGetUnreadNotificationCount } from '../../hooks/useQueries';
import { useState } from 'react';
import { Role } from '../../backend';

export default function Header() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: profile } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsCallerAdmin();
  const { data: unreadCount = 0 } = useGetUnreadNotificationCount();
  const items = useCartStore((state) => state.items);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = !!identity;
  const isSupplier = profile?.role === Role.supplier;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2">
            <img 
              src="/assets/generated/market-logo.dim_512x512.png" 
              alt="LeeMarket" 
              className="h-10 w-10 rounded-lg"
            />
            <span className="hidden font-semibold sm:inline-block">LeeMarket</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-2 md:flex">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/">
              <Store className="mr-2 h-4 w-4" />
              Products
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/shops">
              <Store className="mr-2 h-4 w-4" />
              Shops
            </Link>
          </Button>
          {isAuthenticated && (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/orders">
                  <Package className="mr-2 h-4 w-4" />
                  Orders
                </Link>
              </Button>
              {isSupplier && (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/supplier">
                    <User className="mr-2 h-4 w-4" />
                    Supplier
                  </Link>
                </Button>
              )}
              {isAdmin && (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/admin">
                    <User className="mr-2 h-4 w-4" />
                    Admin
                  </Link>
                </Button>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => navigate({ to: '/notifications' })}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => navigate({ to: '/cart' })}
          >
            <ShoppingCart className="h-5 w-5" />
            {items.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                {items.length}
              </span>
            )}
          </Button>
          <div className="hidden md:block">
            <LoginButton />
          </div>

          {/* Mobile Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px]">
              <nav className="flex flex-col gap-4 pt-8">
                <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileMenuOpen(false)}>
                  <Link to="/">
                    <Store className="mr-2 h-4 w-4" />
                    Products
                  </Link>
                </Button>
                <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileMenuOpen(false)}>
                  <Link to="/shops">
                    <Store className="mr-2 h-4 w-4" />
                    Shops
                  </Link>
                </Button>
                {isAuthenticated && (
                  <>
                    <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileMenuOpen(false)}>
                      <Link to="/notifications">
                        <Bell className="mr-2 h-4 w-4" />
                        Notifications
                        {unreadCount > 0 && (
                          <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </Link>
                    </Button>
                    <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileMenuOpen(false)}>
                      <Link to="/orders">
                        <Package className="mr-2 h-4 w-4" />
                        Orders
                      </Link>
                    </Button>
                    {isSupplier && (
                      <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileMenuOpen(false)}>
                        <Link to="/supplier">
                          <User className="mr-2 h-4 w-4" />
                          Supplier Dashboard
                        </Link>
                      </Button>
                    )}
                    {isAdmin && (
                      <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileMenuOpen(false)}>
                        <Link to="/admin">
                          <User className="mr-2 h-4 w-4" />
                          Admin Dashboard
                        </Link>
                      </Button>
                    )}
                  </>
                )}
                <div className="pt-4">
                  <LoginButton />
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
