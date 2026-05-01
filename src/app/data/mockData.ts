import { Courier, Order, SavedAddress } from "../types";

export const mockCouriers: Courier[] = [
  {
    id: "c1",
    name: "Alex Johnson",
    rating: 4.8,
    totalDeliveries: 342,
    position: [40.7589, -73.9851],
    isOnline: true,
  },
  {
    id: "c2",
    name: "Maria Garcia",
    rating: 4.9,
    totalDeliveries: 521,
    position: [40.7614, -73.9776],
    isOnline: true,
  },
  {
    id: "c3",
    name: "James Chen",
    rating: 4.7,
    totalDeliveries: 198,
    position: [40.7549, -73.9840],
    isOnline: true,
  },
  {
    id: "c4",
    name: "Sarah Williams",
    rating: 5.0,
    totalDeliveries: 689,
    position: [40.7580, -73.9855],
    isOnline: false,
  },
];

export const mockSavedAddresses: SavedAddress[] = [
  {
    id: "a1",
    label: "Home",
    address: "123 Main St, New York, NY 10001",
    location: [40.7589, -73.9851],
  },
  {
    id: "a2",
    label: "Work",
    address: "456 Park Ave, New York, NY 10022",
    location: [40.7614, -73.9776],
  },
  {
    id: "a3",
    label: "Gym",
    address: "789 Broadway, New York, NY 10003",
    location: [40.7308, -73.9973],
  },
];

export const mockActiveOrder: Order = {
  id: "ord123",
  customerId: "user1",
  courierId: "c2",
  pickupAddress: "123 Main St, New York, NY 10001",
  pickupLocation: [40.7589, -73.9851],
  deliveryAddress: "456 Park Ave, New York, NY 10022",
  deliveryLocation: [40.7614, -73.9776],
  itemType: "document",
  estimatedWeight: 0.5,
  price: 50,
  status: "in-transit",
  createdAt: new Date("2026-04-28T14:30:00"),
  verificationCode: "4782",
  estimatedPickupTime: new Date("2026-04-28T14:45:00"),
  estimatedDeliveryTime: new Date("2026-04-28T15:10:00"),
  courierPosition: [40.7600, -73.9810],
};

export const mockIncomingOrder: Order = {
  id: "ord456",
  customerId: "user2",
  pickupAddress: "789 5th Ave, New York, NY 10021",
  pickupLocation: [40.7736, -73.9651],
  deliveryAddress: "321 Broadway, New York, NY 10007",
  deliveryLocation: [40.7127, -74.0059],
  itemType: "bag",
  estimatedWeight: 2.0,
  price: 50,
  status: "pending",
  createdAt: new Date("2026-04-28T15:00:00"),
};

export const courierEarnings = {
  today: 275, // 11 deliveries * 25 EGP per delivery
  completedTrips: 11,
  totalDistance: 42.3, // km
  onlineTime: "5h 23m",
};
