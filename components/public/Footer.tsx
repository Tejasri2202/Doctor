import Link from "next/link";
import Image from "next/image";
import { FaFacebook, FaTwitter, FaLinkedin, FaInstagram } from "react-icons/fa";

export default function Footer() {
  const links = [
    {
      title: "About Us",
      links: [
        { label: "Team", href: "/#team" },
        { label: "FAQ", href: "/#faqs" },
      ],
    },
    {
      title: "Services",
      links: [
        { label: "How it Works", href: "/#howitworks" },
        { label: "Patient Guides", href: "#" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: "Terms of Service", href: "/terms" },
      ],
    },
  ];

  return (
    <footer className="bg-gray-900 text-white py-6">
      <div className="container mx-auto px-5">
        {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="lg:col-span-2 lg:pr-8">
            <div className="flex items-center space-x-2 mb-4">
              <Link href="/" className="flex items-center space-x-3">
                <div className="bg-blue-100 p-1.5 rounded-full shadow-md">
                  <Image
                    src="/img/doctor-logo.png"
                    alt="MedConnect Logo"
                    width={50}
                    height={50}
                    priority
                    className="rounded-full"
                  />
                </div>
              </Link>
            </div>
            <p className="text-gray-400 mb-6">
              Connecting Doctors for better health outcomes.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white">
                <FaFacebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <FaTwitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <FaLinkedin className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <FaInstagram className="h-5 w-5" />
              </a>
            </div>
          </div>

          {links.map((section) => (
            <div key={section.title}>
              <h3 className="text-lg font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-gray-400 hover:text-white transition"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div> */}

        <div className="border-t border-gray-800 mt-7 pt-2 text-center text-gray-400">
          <p>© {new Date().getFullYear()} Dr Bridge. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
