import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Documents {
  practiceLicense?: string;
  medicalCertificate?: string;
  identityProof?: string;
}

export type Doctor = {
  _id?: string;
  id: string;
  firstName: string;
  lastName: string;
  gender: "male" | "female" | "other";
  email: string;
  phone: string;
  status: "pending" | "approved" | "rejected";
  clinicPhone: string;
  planType: "general" | "specialist";
  specialty?: string;
  bio: string;
  qualification: string;
  experience: number;
  image: string;
  socials?: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
  };
  totalSentReferrals?: number;
  totalReceivedReferrals?: number;
  // Subscription fields (mirrors backend DoctorSchema)
  isSubscribed?: boolean;
  paymentStatus?: boolean;
  subscriptionStatus?: "active" | "expired" | "canceled";
  subscriptionStartDate?: string | Date;
  subscriptionEndDate?: string | Date;
  subscriptionDuration?: number;
  subscriptionPlan?: string; // typically the Subscription _id
  schedule: Array<{
    day: string;
    timeSlots: Array<{
      startTime: string;
      endTime: string;
      location: string;
    }>;
    isAvailable: boolean;
  }>;
  locations: Array<{
    address: string;
    city: string;
    state: string;
    country: string;
    zipcode: string;
  }>;
  gallery?: Array<{
    imageUrl: string;
    title: string;
    subtitle: string;
  }>;
  documents?: Documents;
};

interface DoctorStore {
  doctor: Doctor | null;
  totalSentReferrals?: number;
  totalReceivedReferrals?: number;
  setDoctor: (
    doctor: Doctor,
    referrals?: { sent: number; received: number }
  ) => void;
  updateDoctor: (updates: Partial<Doctor>) => void;
  resetDoctor: () => void;
}

export const useDoctorStore = create<DoctorStore>()(
  persist(
    (set) => ({
      doctor: null,
      totalSentReferrals: 0,
      totalReceivedReferrals: 0,
      setDoctor: (doctor, referrals) =>
        set({
          doctor,
          totalSentReferrals: referrals?.sent ?? 0,
          totalReceivedReferrals: referrals?.received ?? 0,
        }),
      updateDoctor: (updates) =>
        set((state) => ({
          doctor: state.doctor ? { ...state.doctor, ...updates } : null,
        })),
      resetDoctor: () =>
        set({
          doctor: null,
          totalSentReferrals: 0,
          totalReceivedReferrals: 0,
        }),
    }),
    {
      name: "doctor-storage",
    }
  )
);
