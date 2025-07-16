import { FaHeart } from "react-icons/fa";

export default function DoctorFooter() {
  return (
    <footer className="bg-white border-t border-gray-200 py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-500 flex items-center">
            Made with <FaHeart className="mx-1 text-red-500" /> for doctors
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-sm text-gray-500 hover:text-gray-600">
              Privacy
            </a>
            <a href="#" className="text-sm text-gray-500 hover:text-gray-600">
              Terms
            </a>
            <a href="#" className="text-sm text-gray-500 hover:text-gray-600">
              Help
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
