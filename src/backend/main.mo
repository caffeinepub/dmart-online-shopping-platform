import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Categories
  public type Category = {
    id : Nat;
    name : Text;
  };

  let categories = Map.empty<Nat, Category>();
  let categoriesIndex = Map.empty<Text, Nat>();
  var categoriesNextId = 0;

  // Products
  public type Product = {
    id : Nat;
    name : Text;
    categoryId : Nat;
    price : Nat;
    description : Text;
    image : Blob;
    inventoryCount : Nat;
  };

  let products = Map.empty<Nat, Product>();
  let productsIndex = Map.empty<Text, Nat>();
  var productsNextId = 0;

  // Carts
  public type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  public type Cart = {
    items : [CartItem];
  };

  let carts = Map.empty<Principal, Cart>();

  // Orders
  public type OrderItem = {
    productId : Nat;
    productName : Text;
    quantity : Nat;
    price : Nat;
  };

  public type OrderStatus = {
    #pending;
    #confirmed;
    #shipped;
    #delivered;
    #cancelled;
  };

  public type Order_ = {
    id : Nat;
    userId : Principal;
    items : [OrderItem];
    totalAmount : Nat;
    status : OrderStatus;
    timestamp : Int;
  };

  let orders = Map.empty<Nat, Order_>();
  var ordersNextId = 0;

  // User Profiles
  public type UserProfile = {
    name : Text;
    email : Text;
    address : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // State
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type CatalogStatus = {
    hasCategories : Bool;
    hasProducts : Bool;
  };

  public query ({ caller }) func isBootstrapped() : async CatalogStatus {
    let hasCategories = categoriesNextId > 0;
    let hasProducts = productsNextId > 0;

    if (hasCategories != hasProducts) {
      Runtime.trap("Inconsistent catalog state: categories = " # debug_show(hasCategories) # ", products = " # debug_show(hasProducts));
    };
    {
      hasCategories;
      hasProducts;
    };
  };

  // Bootstrap catalog with seed data - Public but idempotent
  public shared ({ caller }) func bootstrapCatalog() : async () {
    if (categoriesNextId + productsNextId != 0) {
      // Already bootstrapped, do nothing
      return;
    };

    // Categories
    let seedCategories : [(Nat, Text)] = [
      (0, "Fashion"),
      (1, "Home"),
      (2, "Tech"),
      (3, "Wellness"),
      (4, "Kitchen"),
      (5, "Books"),
      (6, "Art"),
      (7, "Travel"),
      (8, "Grocery"), // D-Mart style
      (9, "Beverages"),
      (10, "Snacks"),
      (11, "Household"),
      (12, "Personal Care"),
      (13, "Dairy"),
      (14, "Frozen Foods"),
    ];

    for ((_, name) in seedCategories.values()) {
      let category : Category = { id = categoriesNextId; name };
      categories.add(categoriesNextId, category);
      categoriesIndex.add(name, categoriesNextId);
      categoriesNextId += 1;
    };

    // Products
    let seedProducts : [(Text, Nat, Nat, Text, Nat)] = [
      // Original products
      ("Classic T-Shirt", 0, 4500, "Classic white cotton t-shirt", 80),
      ("Denim Jeans", 0, 12000, "Slim-fit, distressed blue jeans", 60),
      ("Quilted Duvet", 1, 18000, "Cozy, machine-washable bedding", 150),
      ("Smartwatch", 2, 74900, "Bluetooth, fitness tracking, and notifications", 35),
      ("Noise-Cancelling Earbuds", 2, 9900, "Premium sound with wireless charging", 200),
      ("Essential Oils Set", 3, 3500, "Therapeutic grade sampler pack", 300),
      ("Chef's Knife Set", 4, 25999, "High carbon stainless steel knives", 100),
      ("Cast Iron Skillet", 4, 3999, "Seasoned, oven-safe, 12-inch pan", 150),
      ("Bestselling Novel", 5, 1899, "Award-winning historical fiction", 500),
      ("Cookbook Collection", 5, 4599, "Vegetarian recipes with full-color photos", 600),
      ("Desk Lamp", 1, 2999, "360-degree adjustable LED desk lamp", 300),
      ("Mindfulness Journal", 3, 1699, "12-week guided workbook", 350),
      ("Travel Backpack", 7, 6499, "Water-resistant, anti-theft design", 90),
      ("Business Laptop", 2, 167900, "Core i7, 16GB RAM, 512GB SSD", 10),
      ("Abstract Wall Art", 6, 3299, "Framed canvas collection", 250),
      ("Bluetooth Bookshelf Speakers", 2, 24999, "High-fidelity stereo pair", 85),
      ("Yoga Mat", 3, 2599, "Eco-friendly, non-slip surface", 500),
      ("Espresso Maker", 4, 7999, "Pump pressure, milk frother included", 70),
      ("Versatile Running Shoes", 0, 11899, "Lightweight, breathable mesh", 120),
      ("Scarves Pack", 0, 2499, "Luxury silk-blend collection", 150),
      ("Dreamscape Bedding Set", 1, 21999, "400-thread-count pillow cases", 200),
      ("Pottery Vase", 6, 4599, "Handcrafted ceramic centerpiece", 100),
      ("Baking Essentials Pan Set", 4, 7999, "Dishwasher-safe, nonstick", 90),
      ("Ergonomic Office Chair", 1, 87900, "Adjustable, lumbar support", 20),

      // Grocery
      ("Rice 5kg", 8, 349, "Premium quality long grain rice", 500),
      ("Wheat Flour 5kg", 8, 199, "Fortified wheat flour", 400),
      ("Sugar 1kg", 8, 45, "Pure refined sugar", 600),
      ("Cooking Oil 1L", 8, 120, "Refined sunflower oil", 450),
      ("Red Lentils 1kg", 8, 89, "Protein rich lentils", 350),
      ("Salt 500g", 8, 20, "Iodized table salt", 700),
      ("Chicken Breasts 1kg", 8, 350, "Fresh boneless chicken breasts", 200),

      // Beverages
      ("Green Tea 100g", 9, 110, "Organic loose leaf green tea", 300),
      ("Orange Juice 1L", 9, 99, "100% pure orange juice", 250),
      ("Coffee Beans 500g", 9, 250, "Arabica roast coffee beans", 200),

      // Snacks
      ("Chips 100g", 10, 35, "Potato chips assorted flavors", 400),
      ("Chocolate Bar", 10, 49, "Milk chocolate bar", 350),
      ("Cookies 200g", 10, 60, "Chocolate chip cookies", 300),

      // Household
      ("Laundry Detergent 1L", 11, 210, "Liquid detergent", 250),
      ("Toilet Paper 10 pack", 11, 120, "Soft and strong", 200),
      ("Dish Soap 500ml", 11, 85, "Lemon fragrance", 250),

      // Personal Care
      ("Shampoo 300ml", 12, 120, "Sulfate free formula", 180),
      ("Toothpaste 150g", 12, 60, "Whitening action", 250),
      ("Body Wash 500ml", 12, 130, "Moisturizing body wash", 200),

      // Dairy
      ("Milk 1L", 13, 50, "Organic low fat milk", 300),
      ("Cheddar Cheese 250g", 13, 180, "Matured cheddar cheese", 150),
      ("Yogurt 500g", 13, 70, "Full cream yogurt", 200),

      // Frozen Foods
      ("Frozen Peas 1kg", 14, 90, "Freshly frozen peas", 220),
      ("Frozen Chicken Burgers", 14, 160, "Chicken burger patties", 180),
      ("Frozen Fries 1kg", 14, 110, "Pre-cut French fries", 240),
    ];

    for ((name, categoryId, price, description, inventoryCount) in seedProducts.values()) {
      let product : Product = {
        id = productsNextId;
        name;
        categoryId;
        price;
        description;
        image = Blob.fromArray([0]);
        inventoryCount;
      };
      products.add(productsNextId, product);
      productsIndex.add(name, productsNextId);
      productsNextId += 1;
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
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
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Categories - Admin only for creation, public for browsing
  public shared ({ caller }) func createCategory(name : Text) : async Category {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create categories");
    };
    let category : Category = {
      id = categoriesNextId;
      name;
    };
    categories.add(categoriesNextId, category);
    categoriesIndex.add(name, categoriesNextId);
    categoriesNextId += 1;
    category;
  };

  public query func getCategoryByName(name : Text) : async ?Category {
    switch (categoriesIndex.get(name)) {
      case (null) { null };
      case (?categoryId) { categories.get(categoryId) };
    };
  };

  public query func getAllCategories() : async [Category] {
    categories.values().toArray();
  };

  // Products - Admin only for creation/deletion, public for browsing
  public shared ({ caller }) func createProduct(name : Text, categoryId : Nat, price : Nat, description : Text, image : Blob, inventoryCount : Nat) : async Product {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };
    switch (categories.get(categoryId)) {
      case (null) { Runtime.trap("Category not found") };
      case (_) {
        let product : Product = {
          id = productsNextId;
          name;
          categoryId;
          price;
          description;
          image;
          inventoryCount;
        };
        products.add(productsNextId, product);
        productsIndex.add(name, productsNextId);
        productsNextId += 1;
        product;
      };
    };
  };

  public query func getProductByName(name : Text) : async ?Product {
    switch (productsIndex.get(name)) {
      case (null) { null };
      case (?productId) { products.get(productId) };
    };
  };

  public query func getAllProducts() : async [Product] {
    products.values().toArray();
  };

  public query func getProductsByCategory(categoryId : Nat) : async [Product] {
    products.values().toArray().filter(func(product) { product.categoryId == categoryId });
  };

  public query func searchProducts(searchText : Text) : async [Product] {
    let searchTextLower = searchText.toLower();
    let productArray = products.values().toArray();
    let filteredProducts = productArray.filter(func(product) { product.name.toLower().contains(#text searchTextLower) });
    filteredProducts;
  };

  public shared ({ caller }) func deleteProduct(productId : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    if (products.containsKey(productId)) {
      products.remove(productId);
    } else {
      Runtime.trap("Product not found");
    };
  };

  // Cart operations - User must be authenticated
  public shared ({ caller }) func addToCart(productId : Nat, quantity : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can manage carts");
    };

    // Verify product exists
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        if (quantity > product.inventoryCount) {
          Runtime.trap("Insufficient inventory");
        };

        let currentCart = switch (carts.get(caller)) {
          case (null) { { items = [] } };
          case (?cart) { cart };
        };

        // Update or add item
        let updatedItems = currentCart.items.map(
          func(item) {
            if (item.productId == productId) {
              { productId = item.productId; quantity = item.quantity + quantity };
            } else {
              item;
            };
          }
        );

        let itemExists = currentCart.items.find(func(item) { item.productId == productId });
        let finalItems = switch (itemExists) {
          case (null) {
            updatedItems.concat([{ productId; quantity }]);
          };
          case (?_) { updatedItems };
        };

        carts.add(caller, { items = finalItems });
      };
    };
  };

  public shared ({ caller }) func removeFromCart(productId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can manage carts");
    };

    switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart not found") };
      case (?cart) {
        let updatedItems = cart.items.filter(func(item) { item.productId != productId });
        carts.add(caller, { items = updatedItems });
      };
    };
  };

  public query ({ caller }) func getCart() : async Cart {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view carts");
    };

    switch (carts.get(caller)) {
      case (null) { { items = [] } };
      case (?cart) { cart };
    };
  };

  public shared ({ caller }) func clearCart() : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can manage carts");
    };

    carts.add(caller, { items = [] });
  };

  // Order operations - User must be authenticated
  public shared ({ caller }) func placeOrder() : async Order_ {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    let cart = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?c) { c };
    };

    if (cart.items.size() == 0) {
      Runtime.trap("Cart is empty");
    };

    // Build order items and calculate total
    var orderItems : [OrderItem] = [];
    var totalAmount : Nat = 0;

    for (cartItem in cart.items.vals()) {
      switch (products.get(cartItem.productId)) {
        case (null) { Runtime.trap("Product not found: " # debug_show(cartItem.productId)) };
        case (?product) {
          if (cartItem.quantity > product.inventoryCount) {
            Runtime.trap("Insufficient inventory for product: " # product.name);
          };

          let orderItem : OrderItem = {
            productId = product.id;
            productName = product.name;
            quantity = cartItem.quantity;
            price = product.price;
          };
          orderItems := orderItems.concat([orderItem]);
          totalAmount += product.price * cartItem.quantity;

          // Update inventory
          let updatedProduct = {
            id = product.id;
            name = product.name;
            categoryId = product.categoryId;
            price = product.price;
            description = product.description;
            image = product.image;
            inventoryCount = product.inventoryCount - cartItem.quantity;
          };
          products.add(product.id, updatedProduct);
        };
      };
    };

    let order : Order_ = {
      id = ordersNextId;
      userId = caller;
      items = orderItems;
      totalAmount;
      status = #pending;
      timestamp = Time.now();
    };

    orders.add(ordersNextId, order);
    ordersNextId += 1;

    // Clear cart
    carts.add(caller, { items = [] });

    order;
  };

  public query ({ caller }) func getMyOrders() : async [Order_] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    orders.values().toArray().filter(func(order) { order.userId == caller });
  };

  public query ({ caller }) func getOrder(orderId : Nat) : async ?Order_ {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) {
        // Users can only view their own orders, admins can view all
        if (order.userId == caller or AccessControl.isAdmin(accessControlState, caller)) {
          ?order;
        } else {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
      };
    };
  };

  public query ({ caller }) func getAllOrders() : async [Order_] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };

    orders.values().toArray();
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : OrderStatus) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder = {
          id = order.id;
          userId = order.userId;
          items = order.items;
          totalAmount = order.totalAmount;
          status;
          timestamp = order.timestamp;
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };
};
