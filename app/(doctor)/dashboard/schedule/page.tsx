"use client";

import { FiCalendar, FiMapPin, FiPlus, FiTrash2 } from "react-icons/fi";
import { useDoctorStore } from "@stores/doctorStore";
import { useEffect, useState } from "react";
import TimePicker from "@components/doctor/TimePicker";

const ScheduleCard = () => {
  const { doctor, updateDoctor } = useDoctorStore();
  const [isInitialized, setIsInitialized] = useState(false);

  // Days of week for the schedule
  const daysOfWeek = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  // Initialize empty schedule if needed
  useEffect(() => {
    if (
      doctor &&
      (!doctor.schedule || doctor.schedule.length === 0) &&
      !isInitialized
    ) {
      const defaultSchedule = daysOfWeek.map((day) => ({
        day,
        timeSlots: [],
        isAvailable: false,
      }));

      updateDoctor({ schedule: defaultSchedule });
      setIsInitialized(true);
    }
  }, [doctor, isInitialized, updateDoctor, daysOfWeek]);

  if (!doctor) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-4">Loading schedule...</div>
      </div>
    );
  }

  const handleTimeChange = (
    dayIndex: number,
    slotIndex: number,
    field: "startTime" | "endTime",
    value: string
  ) => {
    const updatedSchedule = [...doctor.schedule];
    const updatedTimeSlots = [...updatedSchedule[dayIndex].timeSlots];
    updatedTimeSlots[slotIndex] = {
      ...updatedTimeSlots[slotIndex],
      [field]: value,
    };
    updatedSchedule[dayIndex] = {
      ...updatedSchedule[dayIndex],
      timeSlots: updatedTimeSlots,
    };
    updateDoctor({ schedule: updatedSchedule });
  };

  const handleLocationChange = (
    dayIndex: number,
    slotIndex: number,
    value: string
  ) => {
    const updatedSchedule = [...doctor.schedule];
    const updatedTimeSlots = [...updatedSchedule[dayIndex].timeSlots];
    updatedTimeSlots[slotIndex] = {
      ...updatedTimeSlots[slotIndex],
      location: value,
    };
    updatedSchedule[dayIndex] = {
      ...updatedSchedule[dayIndex],
      timeSlots: updatedTimeSlots,
    };
    updateDoctor({ schedule: updatedSchedule });
  };

  const toggleAvailability = (dayIndex: number) => {
    const updatedSchedule = [...doctor.schedule];
    const newAvailability = !updatedSchedule[dayIndex].isAvailable;
    updatedSchedule[dayIndex] = {
      ...updatedSchedule[dayIndex],
      isAvailable: newAvailability,
      timeSlots: newAvailability ? [] : updatedSchedule[dayIndex].timeSlots,
    };
    updateDoctor({ schedule: updatedSchedule });
  };

  const formatDayName = (day: string) => {
    return day.charAt(0).toUpperCase() + day.slice(1);
  };

  const addTimeSlot = (dayIndex: number) => {
    const updatedSchedule = [...doctor.schedule];
    const updatedTimeSlots = [
      ...updatedSchedule[dayIndex].timeSlots,
      { startTime: "", endTime: "", location: "" },
    ];
    updatedSchedule[dayIndex] = {
      ...updatedSchedule[dayIndex],
      timeSlots: updatedTimeSlots,
    };
    updateDoctor({ schedule: updatedSchedule });
  };

  const removeTimeSlot = (dayIndex: number, slotIndex: number) => {
    const updatedSchedule = [...doctor.schedule];
    const updatedTimeSlots = updatedSchedule[dayIndex].timeSlots.filter(
      (_, index) => index !== slotIndex
    );
    updatedSchedule[dayIndex] = {
      ...updatedSchedule[dayIndex],
      timeSlots: updatedTimeSlots,
    };
    updateDoctor({ schedule: updatedSchedule });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <FiCalendar className="text-blue-500 mr-3 text-xl" />
          <h2 className="text-xl font-semibold text-gray-800">
            Weekly Schedule
          </h2>
        </div>
      </div>

      <div className="space-y-6">
        {doctor.schedule.map((daySchedule, dayIndex) => (
          <div key={dayIndex} className="bg-gray-50 rounded-md p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <span className="text-gray-700 font-medium min-w-[100px]">
                  {formatDayName(daySchedule.day)}
                </span>

                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={daySchedule.isAvailable}
                    onChange={() => toggleAvailability(dayIndex)}
                    className="h-5 w-5 rounded border-gray-300 text-gray-800 focus:ring-gray-800"
                  />
                  <span className="text-gray-700 whitespace-nowrap">
                    {daySchedule.isAvailable ? "Available" : "Available"}
                  </span>
                </label>
              </div>

              {daySchedule.isAvailable && (
                <button
                  onClick={() => addTimeSlot(dayIndex)}
                  className="flex items-center px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors text-sm"
                >
                  <FiPlus className="mr-1" />
                  Add Time Slot
                </button>
              )}
            </div>

            {daySchedule.isAvailable ? (
              daySchedule.timeSlots.length > 0 ? (
                <div className="space-y-3">
                  {daySchedule.timeSlots.map((timeSlot, slotIndex) => (
                    <div
                      key={slotIndex}
                      className="flex items-center space-x-3 bg-white p-3 rounded-md border border-gray-200"
                    >
                      <TimePicker
                        value={timeSlot.startTime}
                        onChange={(value) =>
                          handleTimeChange(
                            dayIndex,
                            slotIndex,
                            "startTime",
                            value
                          )
                        }
                        placeholder="Start time"
                      />
                      <span className="text-gray-500">to</span>
                      <TimePicker
                        value={timeSlot.endTime}
                        onChange={(value) =>
                          handleTimeChange(
                            dayIndex,
                            slotIndex,
                            "endTime",
                            value
                          )
                        }
                        placeholder="End time"
                      />
                      <div className="relative flex-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <FiMapPin className="text-gray-500" />
                        </div>
                        <input
                          type="text"
                          value={timeSlot.location}
                          onChange={(e) =>
                            handleLocationChange(
                              dayIndex,
                              slotIndex,
                              e.target.value
                            )
                          }
                          className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 w-full"
                          placeholder="Location"
                        />
                      </div>
                      <button
                        onClick={() => removeTimeSlot(dayIndex, slotIndex)}
                        className="text-red-500 hover:text-red-700 transition-colors p-2"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  <p>
                    No time slots added for {formatDayName(daySchedule.day)}
                  </p>
                  <button
                    onClick={() => addTimeSlot(dayIndex)}
                    className="mt-2 px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors text-sm"
                  >
                    Add First Time Slot
                  </button>
                </div>
              )
            ) : (
              <span className="text-gray-400 italic">Not available</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScheduleCard;
