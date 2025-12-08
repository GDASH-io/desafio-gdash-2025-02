import React from "react";
import Navbar from "@/components/ui/navbar";
import Footer from "@/components/ui/footer";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Navbar />
        {children}
        <Footer />
    </div>
    );
}