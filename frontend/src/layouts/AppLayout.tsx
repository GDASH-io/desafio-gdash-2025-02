import Sidebar from "@/components/Sidebar";
import { Outlet } from "react-router-dom";

const AppLayout = () => {
  return (
    <div className="flex">
      <Sidebar />

      <main className="flex-1 p-6 bg-muted/30 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
