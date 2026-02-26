import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { 
  UserProfile, Shop, Product, Order, Review, Dispute, 
  ChatThreadView, ChatMessage, Id, ShopStatus, ProductStatus,
  OrderStatus, PaymentStatus, PaymentMethod, ApprovalStatus, UserApprovalInfo,
  Notification
} from '../backend';
import { ExternalBlob } from '../backend';
import { Principal } from '@dfinity/principal';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Role & Approval Queries
export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsCallerApproved() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isApproved'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerApproved();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRequestApproval() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.requestApproval();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['isApproved'] });
    },
  });
}

// Admin Setup & Management Queries
export function useAdminExists() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['adminExists'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.adminExists();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useBootstrapFirstAdmin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (admin: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.bootstrapFirstAdmin(admin);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['isAdmin'] });
      queryClient.invalidateQueries({ queryKey: ['adminExists'] });
    },
  });
}

export function useGrantAdminPrivileges() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (principal: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.grantAdminPrivileges(principal);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['isAdmin'] });
      queryClient.invalidateQueries({ queryKey: ['adminExists'] });
    },
  });
}

export function useRevokeAdminPrivileges() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (principal: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.revokeAdminPrivileges(principal);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['isAdmin'] });
    },
  });
}

// Notification Queries
export function useGetNotifications() {
  const { actor, isFetching } = useActor();

  return useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getNotifications();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000, // Poll every 10 seconds for new notifications
  });
}

export function useGetUnreadNotificationCount() {
  const { actor, isFetching } = useActor();

  return useQuery<number>({
    queryKey: ['unreadNotificationCount'],
    queryFn: async () => {
      if (!actor) return 0;
      const notifications = await actor.getNotifications();
      return notifications.filter(n => !n.read).length;
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 10000, // Poll every 10 seconds
  });
}

export function useMarkNotificationAsRead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.markNotificationAsRead(notificationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationCount'] });
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.markAllNotificationsAsRead();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationCount'] });
    },
  });
}

export function useDeleteNotification() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteNotification(notificationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationCount'] });
    },
  });
}

// Shop Queries
export function useGetAllShops() {
  const { actor, isFetching } = useActor();

  return useQuery<Shop[]>({
    queryKey: ['shops'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllShops();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetShop(shopId: Id | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<Shop | null>({
    queryKey: ['shop', shopId?.toString()],
    queryFn: async () => {
      if (!actor || !shopId) return null;
      return actor.getShop(shopId);
    },
    enabled: !!actor && !isFetching && !!shopId,
  });
}

export function useGetMyShops() {
  const { actor, isFetching } = useActor();

  return useQuery<Shop[]>({
    queryKey: ['myShops'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyShops();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRegisterShop() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (shopData: { name: string; description: string; contact: string; location: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerShop(shopData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myShops'] });
      queryClient.invalidateQueries({ queryKey: ['shops'] });
    },
  });
}

export function useAddShopLogo() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ shopId, logo }: { shopId: Id; logo: ExternalBlob }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addShopLogo(shopId, logo);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['shop', variables.shopId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['myShops'] });
    },
  });
}

// Product Queries
export function useGetAllProducts() {
  const { actor, isFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetProduct(productId: Id | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<Product | null>({
    queryKey: ['product', productId?.toString()],
    queryFn: async () => {
      if (!actor || !productId) return null;
      return actor.getProduct(productId);
    },
    enabled: !!actor && !isFetching && !!productId,
  });
}

export function useSearchProducts(searchTerm: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ['products', 'search', searchTerm],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchProducts(searchTerm);
    },
    enabled: !!actor && !isFetching && searchTerm.length > 0,
  });
}

export function useFilterProducts(filters: {
  category?: string;
  minPrice?: bigint;
  maxPrice?: bigint;
  shopId?: Id;
}) {
  const { actor, isFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ['products', 'filter', {
      category: filters.category,
      minPrice: filters.minPrice?.toString(),
      maxPrice: filters.maxPrice?.toString(),
      shopId: filters.shopId?.toString(),
    }],
    queryFn: async () => {
      if (!actor) return [];
      return actor.filterProducts(filters);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productData: {
      shopId: Id;
      name: string;
      description: string;
      category: string;
      price: bigint;
      stock: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createProduct(productData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, updates }: {
      productId: Id;
      updates: {
        name?: string;
        description?: string;
        category?: string;
        price?: bigint;
        stock?: bigint;
        status?: ProductStatus;
      };
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProduct(productId, updates);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['product', variables.productId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useAddProductImage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, image }: { productId: Id; image: ExternalBlob }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addProductImage(productId, image);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['product', variables.productId.toString()] });
    },
  });
}

// Order Queries
export function usePlaceOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderData: {
      shopId: Id;
      products: Array<{ productId: Id; quantity: bigint; price: bigint }>;
      paymentMethod: PaymentMethod;
      shippingDetails: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.placeOrder(orderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationCount'] });
    },
  });
}

export function useGetMyOrders() {
  const { actor, isFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['myOrders'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetOrder(orderId: Id | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<Order | null>({
    queryKey: ['order', orderId?.toString()],
    queryFn: async () => {
      if (!actor || !orderId) return null;
      return actor.getOrder(orderId);
    },
    enabled: !!actor && !isFetching && !!orderId,
  });
}

export function useGetShopOrders(shopId: Id | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<Order[]>({
    queryKey: ['shopOrders', shopId?.toString()],
    queryFn: async () => {
      if (!actor || !shopId) return [];
      return actor.getShopOrders(shopId);
    },
    enabled: !!actor && !isFetching && !!shopId,
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, newStatus }: { orderId: Id; newStatus: OrderStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateOrderStatus(orderId, newStatus);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['order', variables.orderId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['shopOrders'] });
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationCount'] });
    },
  });
}

export function useUpdatePaymentStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, newStatus }: { orderId: Id; newStatus: PaymentStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updatePaymentStatus(orderId, newStatus);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['order', variables.orderId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['shopOrders'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationCount'] });
    },
  });
}

// Chat Queries
export function useCreateChatThread() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ shopId, orderId, recipients }: {
      shopId?: Id;
      orderId?: Id;
      recipients: Principal[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createChatThread(shopId || null, orderId || null, recipients);
    },
  });
}

export function useGetMessages(chatId: Id | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<ChatMessage[]>({
    queryKey: ['messages', chatId?.toString()],
    queryFn: async () => {
      if (!actor || !chatId) return [];
      return actor.getMessages(chatId);
    },
    enabled: !!actor && !isFetching && !!chatId,
    refetchInterval: 5000, // Poll every 5 seconds
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ chatId, content }: { chatId: Id; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.sendMessage(chatId, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', variables.chatId.toString()] });
    },
  });
}

export function useReportChatThread() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (chatId: Id) => {
      if (!actor) throw new Error('Actor not available');
      return actor.reportChatThread(chatId);
    },
  });
}

// Review Queries
export function useGetProductReviews(productId: Id | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<Review[]>({
    queryKey: ['productReviews', productId?.toString()],
    queryFn: async () => {
      if (!actor || !productId) return [];
      return actor.getProductReviews(productId);
    },
    enabled: !!actor && !isFetching && !!productId,
  });
}

export function useGetShopReviews(shopId: Id | undefined) {
  const { actor, isFetching } = useActor();

  return useQuery<Review[]>({
    queryKey: ['shopReviews', shopId?.toString()],
    queryFn: async () => {
      if (!actor || !shopId) return [];
      return actor.getShopReviews(shopId);
    },
    enabled: !!actor && !isFetching && !!shopId,
  });
}

export function useAddProductReview() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, rating, comment }: {
      productId: Id;
      rating: bigint;
      comment: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addProductReview(productId, rating, comment);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['productReviews', variables.productId.toString()] });
    },
  });
}

export function useAddShopReview() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ shopId, rating, comment }: {
      shopId: Id;
      rating: bigint;
      comment: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addShopReview(shopId, rating, comment);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['shopReviews', variables.shopId.toString()] });
    },
  });
}

// Dispute Queries
export function useCreateDispute() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, reason }: { orderId: Id; reason: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createDispute(orderId, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['disputes'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationCount'] });
    },
  });
}

export function useGetAllDisputes() {
  const { actor, isFetching } = useActor();

  return useQuery<Dispute[]>({
    queryKey: ['disputes'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllDisputes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useResolveDispute() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ disputeId, resolution }: { disputeId: Id; resolution: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.resolveDispute(disputeId, resolution);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['disputes'] });
    },
  });
}

// Admin Queries
export function useListApprovals() {
  const { actor, isFetching } = useActor();

  return useQuery<UserApprovalInfo[]>({
    queryKey: ['approvals'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listApprovals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetApproval() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, status }: { user: Principal; status: ApprovalStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setApproval(user, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    },
  });
}

export function useApproveShop() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (shopId: Id) => {
      if (!actor) throw new Error('Actor not available');
      return actor.approveShop(shopId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shops'] });
      queryClient.invalidateQueries({ queryKey: ['myShops'] });
    },
  });
}

export function useRejectShop() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ shopId, reason }: { shopId: Id; reason: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.rejectShop(shopId, reason);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shops'] });
      queryClient.invalidateQueries({ queryKey: ['myShops'] });
    },
  });
}

export function useGetReportedChats() {
  const { actor, isFetching } = useActor();

  return useQuery<ChatThreadView[]>({
    queryKey: ['reportedChats'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getReportedChats();
    },
    enabled: !!actor && !isFetching,
  });
}

// Commission Queries
export function useGetCommissionRate() {
  const { actor, isFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ['commissionRate'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getCommissionRate();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetCommissionRate() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rate: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setCommissionRate(rate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commissionRate'] });
    },
  });
}

export function useGetTransactionSummary() {
  const { actor, isFetching } = useActor();

  return useQuery<{
    totalOrders: bigint;
    totalRevenue: bigint;
    totalCommission: bigint;
  }>({
    queryKey: ['transactionSummary'],
    queryFn: async () => {
      if (!actor) return { totalOrders: BigInt(0), totalRevenue: BigInt(0), totalCommission: BigInt(0) };
      return actor.getTransactionSummary();
    },
    enabled: !!actor && !isFetching,
  });
}
