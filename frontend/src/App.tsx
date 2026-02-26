import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import ProductListPage from './pages/marketplace/ProductListPage';
import ProductDetailPage from './pages/marketplace/ProductDetailPage';
import ShopDetailPage from './pages/marketplace/ShopDetailPage';
import CartPage from './pages/cart/CartPage';
import CheckoutPage from './pages/checkout/CheckoutPage';
import OrderHistoryPage from './pages/orders/OrderHistoryPage';
import OrderDetailPage from './pages/orders/OrderDetailPage';
import SupplierDashboardPage from './pages/supplier/SupplierDashboardPage';
import SupplierOnboardingPage from './pages/supplier/SupplierOnboardingPage';
import ProductManagementPage from './pages/supplier/ProductManagementPage';
import ShopOrdersPage from './pages/supplier/ShopOrdersPage';
import ChatThreadPage from './pages/chat/ChatThreadPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminSetupPage from './pages/admin/AdminSetupPage';
import SupplierApprovalsPage from './pages/admin/SupplierApprovalsPage';
import OrdersAdminPage from './pages/admin/OrdersAdminPage';
import CommissionSettingsPage from './pages/admin/CommissionSettingsPage';
import TransactionsPage from './pages/admin/TransactionsPage';
import DisputesPage from './pages/admin/DisputesPage';
import ReportedChatsPage from './pages/admin/ReportedChatsPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import ShopsListPage from './pages/marketplace/ShopsListPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: ProductListPage,
});

const shopsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/shops',
  component: ShopsListPage,
});

const shopRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/shop/$shopId',
  component: ShopDetailPage,
});

const productRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/product/$productId',
  component: ProductDetailPage,
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: CartPage,
});

const checkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/checkout',
  component: CheckoutPage,
});

const ordersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/orders',
  component: OrderHistoryPage,
});

const orderDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/order/$orderId',
  component: OrderDetailPage,
});

const supplierRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/supplier',
  component: SupplierDashboardPage,
});

const supplierDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/supplier/dashboard',
  component: SupplierDashboardPage,
});

const supplierOnboardingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/supplier/onboarding',
  component: SupplierOnboardingPage,
});

const productManagementRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/supplier/products/$shopId',
  component: ProductManagementPage,
});

const shopOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/supplier/orders/$shopId',
  component: ShopOrdersPage,
});

const chatRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/chat/$chatId',
  component: ChatThreadPage,
});

const adminDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: AdminDashboardPage,
});

const adminSetupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/setup',
  component: AdminSetupPage,
});

const supplierApprovalsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/approvals',
  component: SupplierApprovalsPage,
});

const ordersAdminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/orders',
  component: OrdersAdminPage,
});

const commissionSettingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/commission',
  component: CommissionSettingsPage,
});

const transactionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/transactions',
  component: TransactionsPage,
});

const disputesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/disputes',
  component: DisputesPage,
});

const reportedChatsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/reported-chats',
  component: ReportedChatsPage,
});

const adminChatsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/chats',
  component: ReportedChatsPage,
});

const notificationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notifications',
  component: NotificationsPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  shopsRoute,
  shopRoute,
  productRoute,
  cartRoute,
  checkoutRoute,
  ordersRoute,
  orderDetailRoute,
  supplierRoute,
  supplierDashboardRoute,
  supplierOnboardingRoute,
  productManagementRoute,
  shopOrdersRoute,
  chatRoute,
  adminDashboardRoute,
  adminSetupRoute,
  supplierApprovalsRoute,
  ordersAdminRoute,
  commissionSettingsRoute,
  transactionsRoute,
  disputesRoute,
  reportedChatsRoute,
  adminChatsRoute,
  notificationsRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
