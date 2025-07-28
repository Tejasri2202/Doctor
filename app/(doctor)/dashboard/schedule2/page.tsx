"use client";

import { FiCalendar, FiClock, FiMapPin } from "react-icons/fi";
import { useDoctorStore } from "@stores/doctorStore";

const ScheduleCard = () => {
  const { doctor, updateDoctor } = useDoctorStore();

  if (!doctor) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-4">Loading schedule...</div>
      </div>
    );
  }

  const handleTimeChange = (
    index: number,
    field: "startTime" | "endTime",
    value: string
  ) => {
    const updatedSchedule = [...doctor.schedule];
    updatedSchedule[index] = { ...updatedSchedule[index], [field]: value };
    updateDoctor({ schedule: updatedSchedule });
  };

  const handleLocationChange = (index: number, value: string) => {
    const updatedSchedule = [...doctor.schedule];
    updatedSchedule[index] = { ...updatedSchedule[index], location: value };
    updateDoctor({ schedule: updatedSchedule });
  };

  const toggleAvailability = (index: number) => {
    const updatedSchedule = [...doctor.schedule];
    const newAvailability = !updatedSchedule[index].isAvailable;
    updatedSchedule[index] = {
      ...updatedSchedule[index],
      isAvailable: newAvailability,
      ...(newAvailability ? {} : { startTime: "", endTime: "", location: "" }),
    };
    updateDoctor({ schedule: updatedSchedule });
  };

  const formatDayName = (day: string) => {
    return day.charAt(0).toUpperCase() + day.slice(1);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <FiCalendar className="text-blue-500 mr-3 text-xl" />
        <h2 className="text-xl font-semibold text-gray-800">Weekly Schedule</h2>
      </div>

      <div className="space-y-3">
        {doctor.schedule.map((daySchedule, index) => (
          <div key={index} className="bg-gray-50 rounded-md p-4">
            <div className="flex items-center space-x-6">
              {/* Day Name */}
              <span className="text-gray-700 font-medium min-w-[100px]">
                {formatDayName(daySchedule.day)}
              </span>

              {/* Availability Toggle */}
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={daySchedule.isAvailable}
                  onChange={() => toggleAvailability(index)}
                  className="h-5 w-5 rounded border-gray-300 text-gray-800 focus:ring-gray-800"
                />
                <span className="text-gray-700 whitespace-nowrap">
                  {daySchedule.isAvailable ? "Available" : "Off day"}
                </span>
              </label>

              {/* Time and Location Inputs (only shown when available) */}
              {daySchedule.isAvailable ? (
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiClock className="text-gray-500" />
                    </div>
                    <input
                      type="text"
                      value={daySchedule.startTime}
                      onChange={(e) =>
                        handleTimeChange(index, "startTime", e.target.value)
                      }
                      className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 w-32"
                      placeholder="Start time"
                    />
                  </div>
                  <span className="text-gray-500">to</span>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiClock className="text-gray-500" />
                    </div>
                    <input
                      type="text"
                      value={daySchedule.endTime}
                      onChange={(e) =>
                        handleTimeChange(index, "endTime", e.target.value)
                      }
                      className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 w-32"
                      placeholder="End time"
                    />
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiMapPin className="text-gray-500" />
                    </div>
                    <input
                      type="text"
                      value={daySchedule.location || ""}
                      onChange={(e) =>
                        handleLocationChange(index, e.target.value)
                      }
                      className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 w-40"
                      placeholder="Location"
                    />
                  </div>
                </div>
              ) : (
                <span className="text-gray-400 italic">Not available</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScheduleCard;
