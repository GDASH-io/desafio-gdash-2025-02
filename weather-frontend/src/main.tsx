import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
// import { PrivateRoute } from "./componentss/PrivateRoute";
import "./index.css";
import Users from './pages/Users';


ReactDOM.createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
            <Dashboard />
          // <PrivateRoute>
          // </PrivateRoute>
        }
        />
        <Route
        path="/users"
        element={
            <Users />
          // <PrivateRoute>
          // </PrivateRoute>
        }
        />
    </Routes>
  </BrowserRouter>
);
