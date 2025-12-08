import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/login";
import DashBoardPage from "./pages/dashboard";
import RegisterPage from "./pages/register";
import { AuthProvider } from "./context/authContext";
import { Toaster } from "react-hot-toast";
import UsersPage from "./pages/users";
import ProfilePage from "./pages/profile";
import { NotFound } from "./pages/notFound";
import ProtectedRoutes from "./utils/protectedRoutes";
import InsightPage from "./pages/insights";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoutes />}>
            <Route path="/dashboard" element={<DashBoardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/insight" element={<InsightPage />} />
            <Route path="/users" element={<UsersPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </AuthProvider>
  );
}

export default App;
