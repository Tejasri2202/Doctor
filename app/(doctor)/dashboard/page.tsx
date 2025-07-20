"use client";

import { ContactCard } from "@components/doctor/ContactCard";
import { QualificationsCard } from "@components/doctor/QualificationsCard";
import { LocationsCard } from "@components/doctor/LocationsCard";
import { useState } from "react";
import { SocialMediaCard } from "@components/doctor/SocialMediaCard";
import { BasicInfoCard } from "@components/doctor/BasicInforCard";

const ProfileComponent = () => {
  return (
    <div className="space-y-6">
      {/* Basic Information Card */}
      <BasicInfoCard />
      {/* Tell me how you want the next cards styled */}

      <ContactCard />
      <QualificationsCard />
      <LocationsCard />
      <SocialMediaCard />
    </div>
  );
};

export default ProfileComponent;
