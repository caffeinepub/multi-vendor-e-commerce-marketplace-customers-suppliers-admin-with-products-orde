import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";
import AccessControl "authorization/access-control";
import UserApproval "user-approval/approval";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";



actor {
  include MixinStorage();

  public type Id = Nat;

  // *** TYPES ***
  // CONCEPTUAL TYPESAFE REFACTORING IS OUT OF SCOPE FROM STABLE DEVELOPMENT
  // public type ProductId = Nat;
  // public type ShopId = Nat;
  // public type UserId = Principal;
  // public type OrderId = Nat;
  // public type ChatThreadId = Nat;
  // public type DisputeId = Nat;

  // *** ROLES ***
  public type Role = {
    #customer;
    #supplier;
    #admin;
  };

  public type UserProfile = {
    principal : Principal;
    role : Role;
    name : Text;
    email : Text;
    phone : Text;
  };

  // *** SHOP ***
  public type ShopStatus = {
    #pending;
    #approved;
    #rejected : Text;
    #deactivated;
  };

  public type Shop = {
    id : Id;
    owner : Principal;
    name : Text;
    description : Text;
    contact : Text;
    location : Text;
    logo : ?Storage.ExternalBlob;
    status : ShopStatus;
  };

  // *** PRODUCT ***
  public type ProductStatus = { #active; #inactive };
  public type Product = {
    id : Id;
    shopId : Id;
    name : Text;
    description : Text;
    category : Text;
    price : Nat;
    stock : Nat;
    images : [Storage.ExternalBlob];
    status : ProductStatus;
  };

  // *** ORDER ***
  public type OrderStatus = {
    #pending;
    #accepted;
    #preparing;
    #shipped;
    #delivered;
    #cancelled : Text;
    #disputed : Text;
  };

  public type PaymentMethod = {
    #cashOnDelivery;
    #mobileMoney : { provider : Text; reference : ?Text };
    #bankTransfer : { bankName : Text; reference : ?Text };
  };

  public type PaymentStatus = {
    #pending;
    #paid;
    #failed : Text;
    #refunded : Text;
  };

  public type Order = {
    id : Id;
    customer : Principal;
    shopId : Id;
    products : [{
      productId : Id;
      quantity : Nat;
      price : Nat;
    }];
    totalAmount : Nat;
    orderStatus : OrderStatus;
    paymentMethod : PaymentMethod;
    paymentStatus : PaymentStatus;
    shippingDetails : Text;
    placedAt : Time.Time;
  };

  // *** CHAT ***
  public type ChatMessage = {
    sender : Principal;
    timestamp : Time.Time;
    content : Text;
  };

  public type ChatThread = {
    id : Id;
    shopId : ?Id;
    orderId : ?Id;
    participants : [Principal];
    messages : List.List<ChatMessage>;
    reported : Bool;
  };

  public type ChatThreadView = {
    id : Id;
    shopId : ?Id;
    orderId : ?Id;
    participants : [Principal];
    messages : [ChatMessage];
    reported : Bool;
  };

  func toChatThreadView(chat : ChatThread) : ChatThreadView {
    {
      id = chat.id;
      shopId = chat.shopId;
      orderId = chat.orderId;
      participants = chat.participants;
      messages = chat.messages.toArray();
      reported = chat.reported;
    };
  };

  // *** REVIEWS ***
  public type Review = {
    reviewer : Principal;
    rating : Nat; // 1-5
    comment : Text;
    timestamp : Time.Time;
  };

  // *** COMMISSION
  public type CommissionSettings = {
    rate : Nat; // percentage (0-100)
  };

  // *** DISPUTE***
  public type Dispute = {
    id : Id;
    orderId : Id;
    reportedBy : Principal;
    reason : Text;
    status : { #open; #resolved : Text };
    createdAt : Time.Time;
  };

  // *** NOTIFICATIONS ***
  public type NotificationType = {
    #orderPlaced;
    #orderStatusChanged;
    #paymentStatusChanged;
    #disputeCreated;
    #shopApproved;
    #shopRejected;
  };

  public type Notification = {
    id : Nat;
    recipient : Principal;
    notificationType : NotificationType;
    title : Text;
    content : Text;
    relatedId : ?Nat;
    read : Bool;
    createdAt : Time.Time;
  };

  // *** STATE VARIABLES ***
  var nextShopId = 1;
  var nextProductId = 1;
  var nextOrderId = 1;
  var nextChatId = 1;
  var nextDisputeId = 1;
  var nextNotificationId = 1;

  let userProfiles = Map.empty<Principal, UserProfile>();
  let shops = Map.empty<Id, Shop>();
  let products = Map.empty<Id, Product>();
  let orders = Map.empty<Id, Order>();
  let chats = Map.empty<Id, ChatThread>();
  let productReviews = Map.empty<Id, List.List<Review>>();
  let shopReviews = Map.empty<Id, List.List<Review>>();
  let disputes = Map.empty<Id, Dispute>();
  let notifications = Map.empty<Principal, List.List<Notification>>();
  var commissionSettings : CommissionSettings = { rate = 10 };

  // *** AUTHORIZATION ***
  let accessControlState = AccessControl.initState();
  var firstAdminBootstrapped = false;
  include MixinAuthorization(accessControlState);

  // *** USER APPROVAL ***
  let approvalState = UserApproval.initState(accessControlState);

  public query ({ caller }) func isCallerApproved() : async Bool {
    AccessControl.hasPermission(accessControlState, caller, #admin) or UserApproval.isApproved(approvalState, caller);
  };

  public shared ({ caller }) func requestApproval() : async () {
    UserApproval.requestApproval(approvalState, caller);
  };

  public shared ({ caller }) func setApproval(user : Principal, status : UserApproval.ApprovalStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.setApproval(approvalState, user, status);
  };

  public query ({ caller }) func listApprovals() : async [UserApproval.UserApprovalInfo] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.listApprovals(approvalState);
  };

  // *** ADMIN INITIALIZATION AND MANAGEMENT ***
  public shared ({ caller }) func bootstrapFirstAdmin(admin : Principal) : async () {
    // Only allow bootstrapping if no admin has been set yet
    if (firstAdminBootstrapped) {
      Runtime.trap("Unauthorized: Admin already exists, cannot bootstrap");
    };
    AccessControl.assignRole(accessControlState, caller, admin, #admin);
    firstAdminBootstrapped := true;
  };

  public query func adminExists() : async Bool {
    // Return whether any admin has been bootstrapped
    firstAdminBootstrapped;
  };

  public shared ({ caller }) func grantAdminPrivileges(principal : Principal) : async () {
    // AccessControl.assignRole includes admin-only authorization check
    AccessControl.assignRole(accessControlState, caller, principal, #admin);
  };

  public shared ({ caller }) func revokeAdminPrivileges(principal : Principal) : async () {
    // AccessControl.assignRole includes admin-only authorization check
    AccessControl.assignRole(accessControlState, caller, principal, #user);
  };

  // *** USER PROFILE MANAGEMENT ***
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    if (profile.principal != caller) {
      Runtime.trap("Unauthorized: Cannot save profile for another user");
    };

    userProfiles.add(caller, profile);
  };

  // *** NOTIFICATION MANAGEMENT ***
  public query ({ caller }) func getNotifications() : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view notifications");
    };

    switch (notifications.get(caller)) {
      case (null) { [] };
      case (?notifList) { notifList.toArray() };
    };
  };

  public shared ({ caller }) func markNotificationAsRead(notificationId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can modify notifications");
    };

    switch (notifications.get(caller)) {
      case (null) { Runtime.trap("Notification not found") };
      case (?notifList) {
        // Verify the notification belongs to the caller
        let notificationExists = notifList.toArray().any(func(notif : Notification) : Bool {
          notif.id == notificationId and notif.recipient == caller
        });

        if (not notificationExists) {
          Runtime.trap("Unauthorized: Notification not found or does not belong to you");
        };

        let updatedList = notifList.map<Notification, Notification>(
          func(notif) {
            if (notif.id == notificationId) {
              { notif with read = true };
            } else {
              notif;
            };
          }
        );
        notifications.add(caller, updatedList);
      };
    };
  };

  public shared ({ caller }) func markAllNotificationsAsRead() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can modify notifications");
    };

    switch (notifications.get(caller)) {
      case (null) { () };
      case (?notifList) {
        let updatedList = notifList.map<Notification, Notification>(
          func(notif) {
            { notif with read = true };
          }
        );
        notifications.add(caller, updatedList);
      };
    };
  };

  public shared ({ caller }) func deleteNotification(notificationId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can delete notifications");
    };

    switch (notifications.get(caller)) {
      case (null) { Runtime.trap("Notification not found") };
      case (?notifList) {
        // Verify the notification belongs to the caller
        let notificationExists = notifList.toArray().any(func(notif : Notification) : Bool {
          notif.id == notificationId and notif.recipient == caller
        });

        if (not notificationExists) {
          Runtime.trap("Unauthorized: Notification not found or does not belong to you");
        };

        let filteredList = notifList.filter(
          func(notif) {
            notif.id != notificationId
          }
        );
        notifications.add(caller, filteredList);
      };
    };
  };

  // Helper function to create notifications
  func createNotification(recipient : Principal, notificationType : NotificationType, title : Text, content : Text, relatedId : ?Nat) {
    let notificationId = nextNotificationId;
    nextNotificationId += 1;

    let newNotification = {
      id = notificationId;
      recipient;
      notificationType;
      title;
      content;
      relatedId;
      read = false;
      createdAt = Time.now();
    };

    let existingNotifications = switch (notifications.get(recipient)) {
      case (null) { List.empty<Notification>() };
      case (?notifList) { notifList };
    };

    let updatedNotifications = List.singleton<Notification>(newNotification);
    notifications.add(recipient, updatedNotifications);
  };

  func notifyShopOwners(shopId : Id, notificationType : NotificationType, title : Text, content : Text, relatedId : ?Nat) {
    switch (shops.get(shopId)) {
      case (null) {};
      case (?shop) {
        let owner = shop.owner;
        createNotification(owner, notificationType, title, content, relatedId);
      };
    };
  };

  // *** HELPER FUNCTIONS ***
  func isApprovedSupplier(caller : Principal) : Bool {
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return true;
    };

    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) {
        switch (profile.role) {
          case (#supplier) { UserApproval.isApproved(approvalState, caller) };
          case (_) { false };
        };
      };
    };
  };

  func isShopOwner(caller : Principal, shopId : Id) : Bool {
    switch (shops.get(shopId)) {
      case (null) { false };
      case (?shop) { shop.owner == caller };
    };
  };

  func hasUserPurchasedProduct(caller : Principal, productId : Id) : Bool {
    let userOrders = orders.values().toArray().filter(func(order : Order) : Bool {
      order.customer == caller and order.products.any(func(item) : Bool {
        item.productId == productId
      })
    });
    userOrders.size() > 0;
  };

  func hasUserPurchasedFromShop(caller : Principal, shopId : Id) : Bool {
    let userOrders = orders.values().toArray().filter(func(order : Order) : Bool {
      order.customer == caller and order.shopId == shopId
    });
    userOrders.size() > 0;
  };

  func isChatParticipant(caller : Principal, chatId : Id) : Bool {
    switch (chats.get(chatId)) {
      case (null) { false };
      case (?chat) {
        chat.participants.any(func(p : Principal) : Bool { p == caller })
      };
    };
  };

  // *** SHOPS ***
  public shared ({ caller }) func registerShop(shopData : {
    name : Text;
    description : Text;
    contact : Text;
    location : Text;
  }) : async {
    id : Id;
    pending : Bool;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can register shops");
    };

    if (not isApprovedSupplier(caller)) {
      Runtime.trap("Unauthorized: Only approved suppliers can register shops");
    };

    let shopId = nextShopId;
    nextShopId += 1;

    let shop = {
      id = shopId;
      owner = caller;
      name = shopData.name;
      description = shopData.description;
      contact = shopData.contact;
      location = shopData.location;
      logo = null;
      status = #pending;
    };

    shops.add(shopId, shop);
    {
      id = shopId;
      pending = true;
    };
  };

  public shared ({ caller }) func approveShop(shopId : Id) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can approve shops");
    };

    switch (shops.get(shopId)) {
      case (null) { Runtime.trap("Shop not found") };
      case (?shop) {
        let updatedShop = { shop with status = #approved };
        shops.add(shopId, updatedShop);

        // Notify shop owner
        createNotification(
          shop.owner,
          #shopApproved,
          "Shop Approved",
          "Your shop '" # shop.name # "' has been approved.",
          ?shopId
        );
      };
    };
  };

  public shared ({ caller }) func rejectShop(shopId : Id, reason : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can reject shops");
    };

    switch (shops.get(shopId)) {
      case (null) { Runtime.trap("Shop not found") };
      case (?shop) {
        let updatedShop = { shop with status = #rejected(reason) };
        shops.add(shopId, updatedShop);

        // Notify shop owner
        createNotification(
          shop.owner,
          #shopRejected,
          "Shop Rejected",
          "Your shop '" # shop.name # "' was rejected: " # reason,
          ?shopId
        );
      };
    };
  };

  public shared ({ caller }) func deactivateShop(shopId : Id) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller) and not isShopOwner(caller, shopId)) {
      Runtime.trap("Unauthorized: Only admins or shop owners can deactivate shops");
    };

    switch (shops.get(shopId)) {
      case (null) { Runtime.trap("Shop not found") };
      case (?shop) {
        let updatedShop = { shop with status = #deactivated };
        shops.add(shopId, updatedShop);
      };
    };
  };

  public shared ({ caller }) func addShopLogo(shopId : Id, logo : Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can add logos");
    };

    switch (shops.get(shopId)) {
      case (null) { Runtime.trap("Shop not found") };
      case (?shop) {
        if (shop.owner != caller) {
          Runtime.trap("Unauthorized: Only shop owner can add logo");
        };
        let updatedShop = { shop with logo = ?logo };
        shops.add(shopId, updatedShop);
      };
    };
  };

  public query ({ caller }) func getShop(shopId : Id) : async ?Shop {
    shops.get(shopId);
  };

  public query ({ caller }) func getAllShops() : async [Shop] {
    shops.values().toArray();
  };

  public query ({ caller }) func getMyShops() : async [Shop] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view their shops");
    };

    shops.values().toArray().filter(func(shop : Shop) : Bool {
      shop.owner == caller
    });
  };

  // *** PRODUCTS ***
  public shared ({ caller }) func createProduct(productData : {
    shopId : Id;
    name : Text;
    description : Text;
    category : Text;
    price : Nat;
    stock : Nat;
  }) : async Id {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create products");
    };

    if (not isApprovedSupplier(caller)) {
      Runtime.trap("Unauthorized: Only approved suppliers can create products");
    };

    switch (shops.get(productData.shopId)) {
      case (null) { Runtime.trap("Shop not found") };
      case (?shop) {
        if (shop.owner != caller) {
          Runtime.trap("Unauthorized: Only shop owner can add products");
        };

        switch (shop.status) {
          case (#approved) {};
          case (_) { Runtime.trap("Unauthorized: Shop must be approved to add products") };
        };

        let productId = nextProductId;
        nextProductId += 1;

        let product = {
          id = productId;
          shopId = productData.shopId;
          name = productData.name;
          description = productData.description;
          category = productData.category;
          price = productData.price;
          stock = productData.stock;
          images = [];
          status = #active;
        };

        products.add(productId, product);
        productId;
      };
    };
  };

  public shared ({ caller }) func updateProduct(productId : Id, updates : {
    name : ?Text;
    description : ?Text;
    category : ?Text;
    price : ?Nat;
    stock : ?Nat;
    status : ?ProductStatus;
  }) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update products");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        if (not isShopOwner(caller, product.shopId)) {
          Runtime.trap("Unauthorized: Only shop owner can update products");
        };

        let updatedProduct = {
          product with
          name = switch (updates.name) { case (?n) n; case null product.name };
          description = switch (updates.description) { case (?d) d; case null product.description };
          category = switch (updates.category) { case (?c) c; case null product.category };
          price = switch (updates.price) { case (?p) p; case null product.price };
          stock = switch (updates.stock) { case (?s) s; case null product.stock };
          status = switch (updates.status) { case (?st) st; case null product.status };
        };

        products.add(productId, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func addProductImage(productId : Id, image : Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can add product images");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        if (not isShopOwner(caller, product.shopId)) {
          Runtime.trap("Unauthorized: Only shop owner can add product images");
        };

        let updatedImages = [image].concat(product.images);
        let updatedProduct = { product with images = updatedImages };
        products.add(productId, updatedProduct);
      };
    };
  };

  public query ({ caller }) func getProduct(productId : Id) : async ?Product {
    products.get(productId);
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray();
  };

  public query ({ caller }) func searchProducts(search : Text) : async [Product] {
    let searchTerm = search.trim(#char ' ');
    products.values().toArray().filter(func(product : Product) : Bool {
      product.name.contains(#text searchTerm) or
      product.description.contains(#text searchTerm)
    });
  };

  public query ({ caller }) func filterProducts(filters : {
    category : ?Text;
    minPrice : ?Nat;
    maxPrice : ?Nat;
    shopId : ?Id;
  }) : async [Product] {
    products.values().toArray().filter(func(product : Product) : Bool {
      let categoryMatch = switch (filters.category) {
        case (?cat) { product.category == cat };
        case null { true };
      };
      let minPriceMatch = switch (filters.minPrice) {
        case (?min) { product.price >= min };
        case null { true };
      };
      let maxPriceMatch = switch (filters.maxPrice) {
        case (?max) { product.price <= max };
        case null { true };
      };
      let shopMatch = switch (filters.shopId) {
        case (?sid) { product.shopId == sid };
        case null { true };
      };
      categoryMatch and minPriceMatch and maxPriceMatch and shopMatch
    });
  };

  // *** ORDERS ***
  public shared ({ caller }) func placeOrder(orderData : {
    shopId : Id;
    products : [{
      productId : Id;
      quantity : Nat;
      price : Nat;
    }];
    paymentMethod : PaymentMethod;
    shippingDetails : Text;
  }) : async Id {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can place orders");
    };

    // Verify shop exists and is approved
    switch (shops.get(orderData.shopId)) {
      case (null) { Runtime.trap("Shop not found") };
      case (?shop) {
        switch (shop.status) {
          case (#approved) {};
          case (_) { Runtime.trap("Cannot order from unapproved shop") };
        };
      };
    };

    // Verify all products exist and belong to the shop
    for (item in orderData.products.vals()) {
      switch (products.get(item.productId)) {
        case (null) { Runtime.trap("Product not found: " # item.productId.toText()) };
        case (?product) {
          if (product.shopId != orderData.shopId) {
            Runtime.trap("Product does not belong to the specified shop");
          };
          if (product.stock < item.quantity) {
            Runtime.trap("Insufficient stock for product: " # product.name);
          };
        };
      };
    };

    let totalAmount = orderData.products.foldLeft(
      0,
      func(acc : Nat, item : { productId : Id; quantity : Nat; price : Nat }) : Nat {
        acc + (item.price * item.quantity)
      },
    );

    let orderId = nextOrderId;
    nextOrderId += 1;

    let order = {
      id = orderId;
      customer = caller;
      shopId = orderData.shopId;
      products = orderData.products;
      totalAmount;
      orderStatus = #pending;
      paymentMethod = orderData.paymentMethod;
      paymentStatus = #pending;
      shippingDetails = orderData.shippingDetails;
      placedAt = Time.now();
    };

    orders.add(orderId, order);

    // Notify shop owner about the new order
    notifyShopOwners(
      orderData.shopId,
      #orderPlaced,
      "New Order Placed",
      "A new order has been placed for your shop.",
      ?orderId
    );

    orderId;
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Id, newStatus : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update order status");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        // Only shop owner or admin can update order status
        if (not isShopOwner(caller, order.shopId) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only shop owner or admin can update order status");
        };

        let updatedOrder = { order with orderStatus = newStatus };
        orders.add(orderId, updatedOrder);

        // Notify customer about the status change
        createNotification(
          order.customer,
          #orderStatusChanged,
          "Order Status Changed",
          "Your order status has been updated.",
          ?orderId
        );
      };
    };
  };

  public shared ({ caller }) func updatePaymentStatus(orderId : Id, newStatus : PaymentStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update payment status");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        // Only shop owner or admin can update payment status
        if (not isShopOwner(caller, order.shopId) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only shop owner or admin can update payment status");
        };

        let updatedOrder = { order with paymentStatus = newStatus };
        orders.add(orderId, updatedOrder);

        // Notify customer about the payment status change
        createNotification(
          order.customer,
          #paymentStatusChanged,
          "Payment Status Changed",
          "Your payment status has been updated.",
          ?orderId
        );
      };
    };
  };

  public query ({ caller }) func getOrder(orderId : Id) : async ?Order {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view orders");
    };

    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) {
        // Only customer, shop owner, or admin can view order
        if (order.customer == caller or isShopOwner(caller, order.shopId) or AccessControl.isAdmin(accessControlState, caller)) {
          ?order
        } else {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
      };
    };
  };

  public query ({ caller }) func getMyOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view orders");
    };

    orders.values().toArray().filter(func(order : Order) : Bool {
      order.customer == caller
    });
  };

  public query ({ caller }) func getShopOrders(shopId : Id) : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view shop orders");
    };

    if (not isShopOwner(caller, shopId) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only shop owner or admin can view shop orders");
    };

    orders.values().toArray().filter(func(order : Order) : Bool {
      order.shopId == shopId
    });
  };

  // *** CHAT ***
  public shared ({ caller }) func createChatThread(shopId : ?Id, orderId : ?Id, recipients : [Principal]) : async Id {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create chat threads");
    };

    // Verify shop exists if shopId provided
    switch (shopId) {
      case (?sid) {
        switch (shops.get(sid)) {
          case (null) { Runtime.trap("Shop not found") };
          case (_) {};
        };
      };
      case null {};
    };

    // Verify order exists and caller is involved if orderId provided
    switch (orderId) {
      case (?oid) {
        switch (orders.get(oid)) {
          case (null) { Runtime.trap("Order not found") };
          case (?order) {
            if (order.customer != caller and not isShopOwner(caller, order.shopId)) {
              Runtime.trap("Unauthorized: Can only create chat for your own orders");
            };
          };
        };
      };
      case null {};
    };

    let chatId = nextChatId;
    nextChatId += 1;

    let allParticipants = [caller].concat(recipients);

    let chat = {
      id = chatId;
      shopId;
      orderId;
      participants = allParticipants;
      messages = List.empty<ChatMessage>();
      reported = false;
    };

    chats.add(chatId, chat);
    chatId;
  };

  public shared ({ caller }) func sendMessage(chatId : Id, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can send messages");
    };

    switch (chats.get(chatId)) {
      case (null) { Runtime.trap("Chat thread not found") };
      case (?chat) {
        if (not isChatParticipant(caller, chatId)) {
          Runtime.trap("Unauthorized: Only chat participants can send messages");
        };

        let newMessage = {
          sender = caller;
          timestamp = Time.now();
          content;
        };

        let updatedMessages = List.singleton<ChatMessage>(newMessage);
        let updatedChat = { chat with messages = updatedMessages };
        chats.add(chatId, updatedChat);
      };
    };
  };

  public query ({ caller }) func getMessages(chatId : Id) : async [ChatMessage] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view messages");
    };

    switch (chats.get(chatId)) {
      case (null) { Runtime.trap("Chat thread not found") };
      case (?chat) {
        if (not isChatParticipant(caller, chatId) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only chat participants or admins can view messages");
        };
        chat.messages.toArray();
      };
    };
  };

  public shared ({ caller }) func reportChatThread(chatId : Id) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can report chat threads");
    };

    switch (chats.get(chatId)) {
      case (null) { Runtime.trap("Chat thread not found") };
      case (?chat) {
        if (not isChatParticipant(caller, chatId)) {
          Runtime.trap("Unauthorized: Only chat participants can report threads");
        };

        let updatedChat = { chat with reported = true };
        chats.add(chatId, updatedChat);
      };
    };
  };

  public query ({ caller }) func getReportedChats() : async [ChatThreadView] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view reported chats");
    };

    let reportedChats = chats.values().toArray().filter(func(chat : ChatThread) : Bool {
      chat.reported;
    });

    reportedChats.map(func(chat) { toChatThreadView(chat) });
  };

  // *** REVIEWS ***
  public shared ({ caller }) func addProductReview(productId : Id, rating : Nat, comment : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can add reviews");
    };

    if (rating < 1 or rating > 5) {
      Runtime.trap("Rating must be between 1 and 5");
    };

    // Verify product exists
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (_) {};
    };

    // Require purchase to review
    if (not hasUserPurchasedProduct(caller, productId)) {
      Runtime.trap("Unauthorized: Must purchase product before reviewing");
    };

    let newReview = {
      reviewer = caller;
      rating;
      comment;
      timestamp = Time.now();
    };

    let existingReviews = switch (productReviews.get(productId)) {
      case (null) { List.empty<Review>() };
      case (?revList) { revList };
    };

    let updatedReviews = List.singleton<Review>(newReview);
    productReviews.add(productId, updatedReviews);
  };

  public shared ({ caller }) func addShopReview(shopId : Id, rating : Nat, comment : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can add reviews");
    };

    if (rating < 1 or rating > 5) {
      Runtime.trap("Rating must be between 1 and 5");
    };

    // Verify shop exists
    switch (shops.get(shopId)) {
      case (null) { Runtime.trap("Shop not found") };
      case (_) {};
    };

    // Require purchase from shop to review
    if (not hasUserPurchasedFromShop(caller, shopId)) {
      Runtime.trap("Unauthorized: Must purchase from shop before reviewing");
    };

    let newReview = {
      reviewer = caller;
      rating;
      comment;
      timestamp = Time.now();
    };

    let existingReviews = switch (shopReviews.get(shopId)) {
      case (null) { List.empty<Review>() };
      case (?revList) { revList };
    };

    let updatedReviews = List.singleton<Review>(newReview);
    shopReviews.add(shopId, updatedReviews);
  };

  public query ({ caller }) func getProductReviews(productId : Id) : async [Review] {
    switch (productReviews.get(productId)) {
      case (null) { [] };
      case (?revList) { revList.toArray() };
    };
  };

  public query ({ caller }) func getShopReviews(shopId : Id) : async [Review] {
    switch (shopReviews.get(shopId)) {
      case (null) { [] };
      case (?revList) { revList.toArray() };
    };
  };

  // *** DISPUTES ***
  public shared ({ caller }) func createDispute(orderId : Id, reason : Text) : async Id {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create disputes");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        // Only customer or shop owner can create dispute
        if (order.customer != caller and not isShopOwner(caller, order.shopId)) {
          Runtime.trap("Unauthorized: Only order participants can create disputes");
        };

        let disputeId = nextDisputeId;
        nextDisputeId += 1;

        let dispute = {
          id = disputeId;
          orderId;
          reportedBy = caller;
          reason;
          status = #open;
          createdAt = Time.now();
        };

        disputes.add(disputeId, dispute);

        // Update order status to disputed
        let updatedOrder = { order with orderStatus = #disputed(reason) };
        orders.add(orderId, updatedOrder);

        // Notify customer and shop owner about the dispute
        createNotification(
          order.customer,
          #disputeCreated,
          "Dispute Created",
          "A dispute has been created for your order.",
          ?orderId
        );
        notifyShopOwners(
          order.shopId,
          #disputeCreated,
          "Dispute Created",
          "A dispute has been created for one of your orders.",
          ?orderId
        );
        disputeId;
      };
    };
  };

  public shared ({ caller }) func resolveDispute(disputeId : Id, resolution : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can resolve disputes");
    };

    switch (disputes.get(disputeId)) {
      case (null) { Runtime.trap("Dispute not found") };
      case (?dispute) {
        let updatedDispute = { dispute with status = #resolved(resolution) };
        disputes.add(disputeId, updatedDispute);
      };
    };
  };

  public query ({ caller }) func getDispute(disputeId : Id) : async ?Dispute {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view disputes");
    };

    disputes.get(disputeId);
  };

  public query ({ caller }) func getAllDisputes() : async [Dispute] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all disputes");
    };

    disputes.values().toArray();
  };

  // *** COMMISSION MANAGEMENT ***
  public shared ({ caller }) func setCommissionRate(rate : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can set commission rate");
    };

    if (rate > 100) {
      Runtime.trap("Commission rate must be between 0 and 100");
    };

    commissionSettings := { rate };
  };

  public query ({ caller }) func getCommissionRate() : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view commission rate");
    };

    commissionSettings.rate;
  };

  public query ({ caller }) func calculateOrderCommission(orderId : Id) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can calculate commissions");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        (order.totalAmount * commissionSettings.rate) / 100
      };
    };
  };

  public query ({ caller }) func getTransactionSummary() : async {
    totalOrders : Nat;
    totalRevenue : Nat;
    totalCommission : Nat;
  } {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view transaction summary");
    };

    let allOrders = orders.values().toArray();
    let totalOrders = allOrders.size();
    let totalRevenue = allOrders.foldLeft(0, func(acc : Nat, order : Order) : Nat {
      acc + order.totalAmount
    });
    let totalCommission = (totalRevenue * commissionSettings.rate) / 100;

    {
      totalOrders;
      totalRevenue;
      totalCommission;
    };
  };
};
