export type ChennaiLocality =
  | 'Anna Nagar'
  | 'T. Nagar'
  | 'Adyar'
  | 'Velachery'
  | 'OMR'
  | 'Porur'
  | 'Guindy'
  | 'Tambaram'
  | 'Sholinganallur';

export type VehicleType = 'Hatchback' | 'Sedan' | 'SUV' | 'EV';

export type ParkingStructureType =
  | 'Covered Stilt'
  | 'Covered Basement'
  | 'Private Carport'
  | 'Open Gated';

export type ListingStatus = 'active' | 'paused';

export interface ParkingFacilities {
  covered: boolean;
  cctv: boolean;
  gatedSecurity: boolean;
  access24x7: boolean;
  evCharging: boolean;
  securityGuard: boolean;
}

export interface ParkingDimensions {
  lengthFt: number;
  widthFt: number;
  clearanceFt?: number;
}

export interface ParkingListing {
  id: string;
  title: string;
  locality: ChennaiLocality;
  pinCode: string;
  address: string;
  landmark: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  monthlyRentInr: number;
  securityDepositInr: number;
  structureType: ParkingStructureType;
  vehicleTypes: VehicleType[];
  dimensions: ParkingDimensions;
  facilities: ParkingFacilities;
  accessTimings: string;
  availableFrom: string;
  availableSlots: number;
  description: string;
  imageUrl: string;
  ownerId: string;
  ownerName: string;
  ownerRoleLabel: string;
  ownerResponseTime: string;
  status: ListingStatus;
  isDemo: boolean;
  featured?: boolean;
  createdAt: string;
}

export type UserRole = 'renter' | 'owner';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  preferredLocality: ChennaiLocality;
  vehicleModel?: string;
  vehicleNumber?: string;
  joinedDate: string;
  isDemoAccount: boolean;
}

export type BookingRequestStatus = 'pending' | 'approved' | 'declined' | 'cancelled';

export interface BookingRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  locality: ChennaiLocality;
  monthlyRentInr: number;
  securityDepositInr: number;
  renterId: string;
  renterName: string;
  renterPhone: string;
  ownerId: string;
  ownerName: string;
  vehicleType: VehicleType;
  vehicleModel: string;
  startDate: string;
  durationMonths: number;
  note: string;
  status: BookingRequestStatus;
  createdAt: string;
  isSimulated: true;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
}

export interface MessageThread {
  id: string;
  listingId: string;
  listingTitle: string;
  locality: ChennaiLocality;
  renterId: string;
  renterName: string;
  ownerId: string;
  ownerName: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface SearchFilters {
  query: string;
  locality: ChennaiLocality | 'All';
  maxRentInr: number;
  vehicleType: VehicleType | 'All';
  covered: boolean;
  cctv: boolean;
  gatedSecurity: boolean;
  access24x7: boolean;
  evCharging: boolean;
  sortBy: 'recommended' | 'rent-asc' | 'rent-desc' | 'size-desc';
}

export type AppPage = 'home' | 'search' | 'list-space' | 'dashboard';
