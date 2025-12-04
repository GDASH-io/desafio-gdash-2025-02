import { createBrowserRouter, Navigate } from "react-router-dom";
import { Dashboard } from "@/pages/dashboard/dashboard";
import { SignIn } from "@/pages/auth/sign-in";
import { SignUp } from "@/pages/auth/sign-up";
import { ProtectedRoute } from "./protected-route";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard"/> ,
  },
  {
    path: "/auth/sign-in",
    element: <SignIn />,
  },
  {
    path: "/auth/sign-up",
    element: <SignUp />,
  },
  {
    path: "/dashboard",
    element: <ProtectedRoute><Dashboard /></ProtectedRoute>,
  },
]);
