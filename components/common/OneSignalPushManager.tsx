// app/components/OneSignalPushManager.tsx (Simplest version)
"use client";

import { useDoctorStore } from "@stores/doctorStore";
import { useEffect } from "react";

declare global {
  interface Window {
    OneSignal: any;
  }
}

const OneSignalPushManager = () => {
  const doctor = useDoctorStore((state) => state.doctor);

  useEffect(() => {
    if (!doctor?.id || typeof window === "undefined") return;

    // OneSignal will automatically show its own prompt
    // We just need to set the user ID when ready
    const setUserId = () => {
      if (window.OneSignal) {
        window.OneSignal.getNotificationPermission().then(
          (permission: string) => {
            if (permission === "granted") {
              window.OneSignal.setExternalUserId(doctor.id);
            }
          }
        );
      }
    };

    if (window.OneSignal && window.OneSignal.init) {
      setUserId();
    } else {
      window.OneSignal = window.OneSignal || [];
      window.OneSignal.push(setUserId);
    }
  }, [doctor?.id]);

  // This component doesn't render anything
  // OneSignal handles the UI automatically
  return null;
};

export default OneSignalPushManager;
