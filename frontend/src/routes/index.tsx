import { createBrowserRouter } from "react-router-dom";
import { Dashboard } from "@/pages/dashboard/dashboard";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <h1>Home</h1>,
  },
  {
    path: "/dashboard",
    element: <Dashboard />,
  },
]);
