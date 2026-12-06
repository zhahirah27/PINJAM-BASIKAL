export type Language = 'ms' | 'en';

export type UserRole = 'borrower' | 'officer';

export type BorrowerScreen =
  | 'home'
  | 'station'
  | 'scan'
  | 'loan'
  | 'report'
  | 'fines'
  | 'profile';

export type OfficerSection =
  | 'dashboard'
  | 'counter'
  | 'inspection'
  | 'overdue'
  | 'fines'
  | 'maintenance';

export type BikeCategory = 'City' | 'Mountain' | 'Foldable';

export type BikeStatus =
  | 'available'
  | 'reserved'
  | 'on_loan'
  | 'inspection'
  | 'repair'
  | 'lost';

export interface Station {
  id: string;
  name: string;
  nameEn: string;
  location: string;
  locationEn: string;
  coords: string;
  capacity: number;
  hoursShort: string;
  hoursShortEn: string;
  hoursFull: string;
  hoursFullEn: string;
  badgeTone: 'available' | 'reserved';
}

export interface Bicycle {
  id: string;
  code: string;
  model: string;
  category: BikeCategory;
  color: string;
  colorEn: string;
  conditionNote: string;
  conditionNoteEn: string;
  stationId: string;
  status: BikeStatus;
  imageUrl: string;
  expectedReturn?: string;
  borrowerName?: string;
  borrowerId?: string;
  reservedUntil?: number;
}

export interface ActiveLoan {
  id: string;
  bikeId: string;
  bikeCode: string;
  bikeModel: string;
  stationId: string;
  stationName: string;
  borrowerName: string;
  borrowerId: string;
  startedAt: number;
  dueAt: number;
  dueTimeLabel: string;
}

export interface FineRecord {
  id: string;
  borrowerName: string;
  studentId: string;
  accountNote: string;
  accountNoteEn: string;
  typeLabel: string;
  typeLabelEn: string;
  amountRm: number;
  status: 'unpaid' | 'paid';
  receiptNo?: string;
  isBlocked?: boolean;
}

export interface DamageReport {
  id: string;
  bikeId: string;
  bikeCode: string;
  bikeModel: string;
  category: string;
  description: string;
  photoUrls: string[];
  severity: 'Kritikal' | 'Sederhana' | 'Ringan';
  confidence: number;
  summaryMs: string;
  summaryEn: string;
  recommendedStatus: 'Dalam Baiki' | 'Perlu Semakan';
  status: 'open' | 'resolved';
  reportedBy: string;
  reportedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  titleMs: string;
  titleEn: string;
  bodyMs: string;
  bodyEn: string;
  time: string;
  unread: boolean;
}
