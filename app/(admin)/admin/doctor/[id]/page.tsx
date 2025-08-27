"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import DoctorProfile from "@components/public/DoctorProfile";

export default function DoctorProfilePage() {
  const params = useParams();
  const doctorId = params.id as string;

  return <DoctorProfile doctorId={doctorId} isAdmin={true} />;
}
