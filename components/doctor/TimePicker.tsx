"use client";

import { useState, useRef, useEffect } from "react";
import { FiClock } from "react-icons/fi";

interface TimePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const TimePicker = ({
  value,
  onChange,
  placeholder = "Select time",
}: TimePickerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Generate time options in 30-minute intervals - AM first, then PM
  const timeOptions = [];

  // Generate AM times (1:00AM to 11:30AM)
  for (let hour = 1; hour <= 11; hour++) {
    for (let minute of ["00", "30"]) {
      timeOptions.push(`${hour}:${minute}AM`);
    }
  }
  // Add 12:00AM and 12:30AM
  timeOptions.push("12:00AM", "12:30AM");

  // Generate PM times (1:00PM to 11:30PM)
  for (let hour = 1; hour <= 11; hour++) {
    for (let minute of ["00", "30"]) {
      timeOptions.push(`${hour}:${minute}PM`);
    }
  }
  // Add 12:00PM and 12:30PM
  timeOptions.push("12:00PM", "12:30PM");

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (time: string) => {
    onChange(time);
    setIsOpen(false);
  };

  return (
    <div className="relative w-32" ref={dropdownRef}>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <FiClock className="text-gray-500" />
        </div>
        <input
          type="text"
          value={value}
          readOnly
          placeholder={placeholder}
          onClick={() => setIsOpen(!isOpen)}
          className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 w-full cursor-pointer bg-white"
        />
      </div>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {timeOptions.map((time) => (
            <div
              key={time}
              onClick={() => handleSelect(time)}
              className={`px-4 py-2 cursor-pointer hover:bg-blue-50 ${
                value === time ? "bg-blue-100 text-blue-800" : "text-gray-700"
              }`}
            >
              {time}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TimePicker;
