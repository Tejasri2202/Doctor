// context/DoctorContext.tsx
"use client";

import { createContext, useContext, useState } from "react";

const specialties = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Orthopedics",
  "Dermatology",
  "Ophthalmology",
  "Pulmonology",
  "Gastroenterology",
  "General Practice",
] as const;
type Specialty = (typeof specialties)[number];
type Gender = "male" | "female" | "other";
type PlanType = "general" | "specialist";

interface Socials {
  instagram?: string;
  facebook?: string;
  linkedin?: string;
}

interface Location {
  address: string;
  city: string;
  state: string;
  country: string;
  zipcode: string;
}

interface ScheduleDay {
  day:
    | "monday"
    | "tuesday"
    | "wednesday"
    | "thursday"
    | "friday"
    | "saturday"
    | "sunday";
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}
interface Location {
  address: string;
  city: string;
  state: string;
  country: string;
  zipcode: string;
}
interface DoctorData {
  // Your full doctor data interface here
  firstName: string;
  lastName: string;
  gender: Gender;
  email: string;
  phone: string;
  planType: PlanType;
  specialty: Specialty | "";
  bio: string;
  password: string;
  image: File | null;
  experience: string;
  qualification: string;
  socials: Socials;
  schedule: ScheduleDay[];
  locations: Location[];
  // ... include all other fields from your data model
}

interface DoctorContextType {
  doctor: DoctorData | null;
  initializeDoctor: (data: DoctorData) => void;
  updateDoctor: (updates: Partial<DoctorData>) => void;
}

const DoctorContext = createContext<DoctorContextType | undefined>(undefined);

export function DoctorProvider({ children }: { children: React.ReactNode }) {
  const [doctor, setDoctor] = useState<DoctorData | null>(null);

  const initializeDoctor = (data: DoctorData) => {
    setDoctor(data);
  };

  const updateDoctor = (updates: Partial<DoctorData>) => {
    if (doctor) {
      setDoctor({ ...doctor, ...updates });
    }
  };

  return (
    <DoctorContext.Provider value={{ doctor, initializeDoctor, updateDoctor }}>
      {children}
    </DoctorContext.Provider>
  );
}

export function useDoctor() {
  const context = useContext(DoctorContext);
  if (!context) {
    throw new Error("useDoctor must be used within a DoctorProvider");
  }
  return context;
}
