export type User = {
  _id: string;
  email: string;
  // Missing until the profile is filled in.
  name?: string;
  addressLine1?: string;
  city?: string;
  country?: string;
  favourites?: string[];
};

export type MenuItem = {
  _id: string;
  name: string;
  price: number;
};

export type Restaurant = {
  _id: string;
  user: string;
  restaurantName: string;
  city: string;
  country: string;
  deliveryPrice: number;
  estimatedDeliveryTime: number;
  cuisines: string[];
  menuItems: MenuItem[];
  imageUrl: string;
  lastUpdated: string;
  // Missing until the first review.
  ratingAverage?: number;
  ratingCount?: number;
};

export type Review = {
  rating: number;
  comment: string;
  createdAt: string;
};

export type CartItem = MenuItem & {
  quantity: number;
};

export type OrderStatus =
  | "placed"
  | "paid"
  | "inProgress"
  | "outForDelivery"
  | "delivered";

export type Order = {
  _id: string;
  restaurant: Omit<Restaurant, "menuItems">;
  user: User;
  cartItems: {
    menuItemId: string;
    name: string;
    quantity: number;
    // Missing on orders from before prices were saved with them.
    price?: number;
  }[];
  deliveryPrice?: number;
  estimatedDeliveryTime?: number;
  deliveryDetails: {
    name: string;
    addressLine1: string;
    city: string;
    email: string;
  };
  totalAmount?: number;
  status: OrderStatus;
  statusHistory?: { status: OrderStatus; at: string }[];
  review?: Review;
  createdAt: string;
};

export type CuisineCount = {
  name: string;
  count: number;
};

export type City = {
  city: string;
  restaurants: number;
};

export type RestaurantReviewsResponse = {
  data: (Review & { name: string })[];
  summary: {
    average: number;
    count: number;
    breakdown: { rating: number; count: number }[];
  };
  pagination: {
    total: number;
    page: number;
    pages: number;
  };
};

export type DishSuggestion = {
  items: {
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
    reason: string;
  }[];
  deliveryPrice: number;
  // Dishes and delivery together, in paise like every price.
  total: number;
  budget: number | null;
  asksAboutHealth: boolean;
};

export type SalesTotal = {
  revenue: number;
  orders: number;
};

export type SalesDay = SalesTotal & { date: string };

export type RestaurantStats = SalesTotal & {
  days: number;
  previous: SalesTotal;
  daily: SalesDay[];
  topItems: { name: string; quantity: number }[];
};

export type RestaurantSearchResponse = {
  data: Restaurant[];
  // Not sent for a city without restaurants.
  cuisines?: CuisineCount[];
  pagination: {
    total: number;
    page: number;
    pages: number;
  };
};
