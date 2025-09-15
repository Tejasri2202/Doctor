import { create } from "zustand";
import { persist } from "zustand/middleware";
interface Documents {
  practiceLicense?: string;
  medicalCertificate?: string;
  identityProof?: string;
}
// Update the Doctor type in your store
type Doctor = {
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
  setDoctor: (doctor: Doctor) => void;
  updateDoctor: (updates: Partial<Doctor>) => void;
  resetDoctor: () => void;
}

export const useDoctorStore = create<DoctorStore>()(
  persist(
    (set) => ({
      doctor: null,
      setDoctor: (doctor) => set({ doctor }),
      updateDoctor: (updates) =>
        set((state) => ({
          doctor: state.doctor ? { ...state.doctor, ...updates } : null,
        })),
      resetDoctor: () => set({ doctor: null }),
    }),
    {
      name: "doctor-storage", // name of the item in the storage
    }
  )
);
