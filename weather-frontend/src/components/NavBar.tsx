import { useState } from "react";
import { 
  NavigationMenu, 
  NavigationMenuItem, 
  NavigationMenuLink, 
  NavigationMenuList 
} from "@/components/ui/navigation-menu";
import { Menu, X } from "lucide-react";

import logo from "../img.png";

const navItems = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Insights", to: "/dashboard/insights" },
  { label: "Weather", to: "/dashboard/weather" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed top-0 left-0 right-0 bg-white border-b shadow-sm z-50">
      <div className="w-full px-6 py-3 flex items-center justify-between">
        
        <a href="/" className="flex items-center gap-2">
          <img 
            src={logo} 
            alt="Logo" 
            className="h-12 w-auto"
          />
        </a>

        <div className="hidden md:flex">
          <NavigationMenu>
            <NavigationMenuList className="flex gap-6">
              {navItems.map((item) => (
                <NavigationMenuItem key={item.to}>
                  <NavigationMenuLink
                    href={item.to}
                    className="
                      text-primary 
                      font-medium 
                      hover:text-primaryDark 
                      transition-colors
                    "
                  >
                    {item.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <button
          className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t shadow-sm">
          <div className="flex flex-col items-start px-6 py-4 gap-4">
            {navItems.map((item) => (
              <a
                key={item.to}
                href={item.to}
                className="text-primary font-medium text-lg hover:text-primaryDark transition-colors"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
