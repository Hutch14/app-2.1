export type ItemType = "document" | "bag" | "small-product";

export type OrderStatus = "pending" | "accepted" | "picked-up" | "in-transit" | "delivered";

export interface Courier {
  id: string;
  name: string;
  rating: number;
  totalDeliveries: number;
  position: [number, number]; // [lat, lng]
  isOnline: boolean;
  avatar?: string;
}

export interface Order {
  id: string;
  customerId: string;
  courierId?: string;
  pickupAddress: string;
  pickupLocation: [number, number];
  deliveryAddress: string;
  deliveryLocation: [number, number];
  itemType: ItemType;
  estimatedWeight: number; // in kg
  price: number;
  status: OrderStatus;
  createdAt: Date;
  verificationCode?: string;
  estimatedPickupTime?: Date;
  estimatedDeliveryTime?: Date;
  courierPosition?: [number, number];
  itemPhoto?: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  location: [number, number];
}
