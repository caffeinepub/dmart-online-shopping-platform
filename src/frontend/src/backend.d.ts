import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Product {
    id: bigint;
    categoryId: bigint;
    name: string;
    description: string;
    inventoryCount: bigint;
    image: Uint8Array;
    price: bigint;
}
export interface CatalogStatus {
    hasCategories: boolean;
    hasProducts: boolean;
}
export interface Order_ {
    id: bigint;
    status: OrderStatus;
    userId: Principal;
    totalAmount: bigint;
    timestamp: bigint;
    items: Array<OrderItem>;
}
export interface OrderItem {
    productId: bigint;
    productName: string;
    quantity: bigint;
    price: bigint;
}
export interface Cart {
    items: Array<CartItem>;
}
export interface CartItem {
    productId: bigint;
    quantity: bigint;
}
export interface Category {
    id: bigint;
    name: string;
}
export interface UserProfile {
    name: string;
    email: string;
    address: string;
}
export enum OrderStatus {
    shipped = "shipped",
    cancelled = "cancelled",
    pending = "pending",
    delivered = "delivered",
    confirmed = "confirmed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addToCart(productId: bigint, quantity: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bootstrapCatalog(): Promise<void>;
    clearCart(): Promise<void>;
    createCategory(name: string): Promise<Category>;
    createProduct(name: string, categoryId: bigint, price: bigint, description: string, image: Uint8Array, inventoryCount: bigint): Promise<Product>;
    deleteProduct(productId: bigint): Promise<void>;
    getAllCategories(): Promise<Array<Category>>;
    getAllOrders(): Promise<Array<Order_>>;
    getAllProducts(): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Cart>;
    getCategoryByName(name: string): Promise<Category | null>;
    getMyOrders(): Promise<Array<Order_>>;
    getOrder(orderId: bigint): Promise<Order_ | null>;
    getProductByName(name: string): Promise<Product | null>;
    getProductsByCategory(categoryId: bigint): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isBootstrapped(): Promise<CatalogStatus>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(): Promise<Order_>;
    removeFromCart(productId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchProducts(searchText: string): Promise<Array<Product>>;
    updateOrderStatus(orderId: bigint, status: OrderStatus): Promise<void>;
}
