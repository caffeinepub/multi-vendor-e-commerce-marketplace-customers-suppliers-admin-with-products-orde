import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface UserProfile {
    principal: Principal;
    name: string;
    role: Role;
    email: string;
    phone: string;
}
export type Time = bigint;
export type PaymentMethod = {
    __kind__: "mobileMoney";
    mobileMoney: {
        provider: string;
        reference?: string;
    };
} | {
    __kind__: "cashOnDelivery";
    cashOnDelivery: null;
} | {
    __kind__: "bankTransfer";
    bankTransfer: {
        reference?: string;
        bankName: string;
    };
};
export interface ChatThreadView {
    id: Id;
    participants: Array<Principal>;
    shopId?: Id;
    messages: Array<ChatMessage>;
    orderId?: Id;
    reported: boolean;
}
export interface Order {
    id: Id;
    paymentStatus: PaymentStatus;
    paymentMethod: PaymentMethod;
    shopId: Id;
    customer: Principal;
    orderStatus: OrderStatus;
    totalAmount: bigint;
    placedAt: Time;
    shippingDetails: string;
    products: Array<{
        productId: Id;
        quantity: bigint;
        price: bigint;
    }>;
}
export interface Dispute {
    id: Id;
    status: {
        __kind__: "resolved";
        resolved: string;
    } | {
        __kind__: "open";
        open: null;
    };
    createdAt: Time;
    orderId: Id;
    reportedBy: Principal;
    reason: string;
}
export interface UserApprovalInfo {
    status: ApprovalStatus;
    principal: Principal;
}
export type OrderStatus = {
    __kind__: "shipped";
    shipped: null;
} | {
    __kind__: "preparing";
    preparing: null;
} | {
    __kind__: "cancelled";
    cancelled: string;
} | {
    __kind__: "disputed";
    disputed: string;
} | {
    __kind__: "pending";
    pending: null;
} | {
    __kind__: "delivered";
    delivered: null;
} | {
    __kind__: "accepted";
    accepted: null;
};
export interface Notification {
    id: bigint;
    title: string;
    content: string;
    notificationType: NotificationType;
    createdAt: Time;
    read: boolean;
    recipient: Principal;
    relatedId?: bigint;
}
export type ShopStatus = {
    __kind__: "pending";
    pending: null;
} | {
    __kind__: "deactivated";
    deactivated: null;
} | {
    __kind__: "approved";
    approved: null;
} | {
    __kind__: "rejected";
    rejected: string;
};
export type Id = bigint;
export interface ChatMessage {
    content: string;
    sender: Principal;
    timestamp: Time;
}
export type PaymentStatus = {
    __kind__: "pending";
    pending: null;
} | {
    __kind__: "paid";
    paid: null;
} | {
    __kind__: "refunded";
    refunded: string;
} | {
    __kind__: "failed";
    failed: string;
};
export interface Shop {
    id: Id;
    status: ShopStatus;
    contact: string;
    owner: Principal;
    logo?: ExternalBlob;
    name: string;
    description: string;
    location: string;
}
export interface Review {
    comment: string;
    timestamp: Time;
    rating: bigint;
    reviewer: Principal;
}
export interface Product {
    id: Id;
    status: ProductStatus;
    shopId: Id;
    name: string;
    description: string;
    stock: bigint;
    category: string;
    price: bigint;
    images: Array<ExternalBlob>;
}
export enum ApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum NotificationType {
    paymentStatusChanged = "paymentStatusChanged",
    shopRejected = "shopRejected",
    orderPlaced = "orderPlaced",
    disputeCreated = "disputeCreated",
    orderStatusChanged = "orderStatusChanged",
    shopApproved = "shopApproved"
}
export enum ProductStatus {
    active = "active",
    inactive = "inactive"
}
export enum Role {
    admin = "admin",
    customer = "customer",
    supplier = "supplier"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProductImage(productId: Id, image: ExternalBlob): Promise<void>;
    addProductReview(productId: Id, rating: bigint, comment: string): Promise<void>;
    addShopLogo(shopId: Id, logo: ExternalBlob): Promise<void>;
    addShopReview(shopId: Id, rating: bigint, comment: string): Promise<void>;
    adminExists(): Promise<boolean>;
    approveShop(shopId: Id): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bootstrapFirstAdmin(admin: Principal): Promise<void>;
    calculateOrderCommission(orderId: Id): Promise<bigint>;
    createChatThread(shopId: Id | null, orderId: Id | null, recipients: Array<Principal>): Promise<Id>;
    createDispute(orderId: Id, reason: string): Promise<Id>;
    createProduct(productData: {
        shopId: Id;
        name: string;
        description: string;
        stock: bigint;
        category: string;
        price: bigint;
    }): Promise<Id>;
    deactivateShop(shopId: Id): Promise<void>;
    deleteNotification(notificationId: bigint): Promise<void>;
    filterProducts(filters: {
        shopId?: Id;
        maxPrice?: bigint;
        category?: string;
        minPrice?: bigint;
    }): Promise<Array<Product>>;
    getAllDisputes(): Promise<Array<Dispute>>;
    getAllProducts(): Promise<Array<Product>>;
    getAllShops(): Promise<Array<Shop>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCommissionRate(): Promise<bigint>;
    getDispute(disputeId: Id): Promise<Dispute | null>;
    getMessages(chatId: Id): Promise<Array<ChatMessage>>;
    getMyOrders(): Promise<Array<Order>>;
    getMyShops(): Promise<Array<Shop>>;
    getNotifications(): Promise<Array<Notification>>;
    getOrder(orderId: Id): Promise<Order | null>;
    getProduct(productId: Id): Promise<Product | null>;
    getProductReviews(productId: Id): Promise<Array<Review>>;
    getReportedChats(): Promise<Array<ChatThreadView>>;
    getShop(shopId: Id): Promise<Shop | null>;
    getShopOrders(shopId: Id): Promise<Array<Order>>;
    getShopReviews(shopId: Id): Promise<Array<Review>>;
    getTransactionSummary(): Promise<{
        totalOrders: bigint;
        totalCommission: bigint;
        totalRevenue: bigint;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    grantAdminPrivileges(principal: Principal): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isCallerApproved(): Promise<boolean>;
    listApprovals(): Promise<Array<UserApprovalInfo>>;
    markAllNotificationsAsRead(): Promise<void>;
    markNotificationAsRead(notificationId: bigint): Promise<void>;
    placeOrder(orderData: {
        paymentMethod: PaymentMethod;
        shopId: Id;
        shippingDetails: string;
        products: Array<{
            productId: Id;
            quantity: bigint;
            price: bigint;
        }>;
    }): Promise<Id>;
    registerShop(shopData: {
        contact: string;
        name: string;
        description: string;
        location: string;
    }): Promise<{
        id: Id;
        pending: boolean;
    }>;
    rejectShop(shopId: Id, reason: string): Promise<void>;
    reportChatThread(chatId: Id): Promise<void>;
    requestApproval(): Promise<void>;
    resolveDispute(disputeId: Id, resolution: string): Promise<void>;
    revokeAdminPrivileges(principal: Principal): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchProducts(search: string): Promise<Array<Product>>;
    sendMessage(chatId: Id, content: string): Promise<void>;
    setApproval(user: Principal, status: ApprovalStatus): Promise<void>;
    setCommissionRate(rate: bigint): Promise<void>;
    updateOrderStatus(orderId: Id, newStatus: OrderStatus): Promise<void>;
    updatePaymentStatus(orderId: Id, newStatus: PaymentStatus): Promise<void>;
    updateProduct(productId: Id, updates: {
        status?: ProductStatus;
        name?: string;
        description?: string;
        stock?: bigint;
        category?: string;
        price?: bigint;
    }): Promise<void>;
}
