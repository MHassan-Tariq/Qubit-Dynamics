export type Role = "Admin" | "Manager" | "Analyst" | "Viewer";
export type UserStatus = "Active" | "Invited" | "Suspended";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  /** ISO date (YYYY-MM-DD) */
  joinedAt: string;
  /** ISO date (YYYY-MM-DD) */
  lastActive: string;
}

export type UserInput = Pick<User, "name" | "email" | "role" | "status">;

export interface RevenuePoint {
  /** ISO month, YYYY-MM */
  month: string;
  revenue: number;
  newCustomers: number;
  churned: number;
}

export type BillingPeriod = "monthly" | "annual";

export interface PricingTier {
  id: string;
  name: string;
  tagline: string;
  /** USD per month billed monthly; null = custom pricing */
  monthly: number | null;
  /** USD per month billed annually; null = custom pricing */
  annualMonthly: number | null;
  features: string[];
  highlighted: boolean;
  cta: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  company: string;
}

export interface Profile {
  name: string;
  email: string;
  role: string;
  bio: string;
  avatarColor?: string;
}

export interface Preferences {
  workspaceName: string;
  weeklyDigest: boolean;
  alertEmails: boolean;
  productUpdates: boolean;
  twoFactor: boolean;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserSummary {
  total: number;
  active: number;
  recent: User[];
}
