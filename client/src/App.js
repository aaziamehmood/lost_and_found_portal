// App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Layout from "./components/layout/Layout";

import Home from "./pages/Home";
import Login from "./pages/Login";
import About from "./pages/About";
import ContactUs from "./pages/ContactUs";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ReportLost from "./pages/ReportLost";
import ReportFound from "./pages/ReportFound";
import BrowseItems from "./pages/BrowseItems";
import ItemDetail from "./pages/ItemDetail";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    localStorage.removeItem("token");
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");

    if (token && userStr) {
      const user = JSON.parse(userStr);
      setIsLoggedIn(true);
      setIsAdmin(user.role === "admin");
    } else {
      setIsLoggedIn(false);
      setIsAdmin(false);
    }
  }, []);

  return (
    <Layout
      isLoggedIn={isLoggedIn}
      isAdmin={isAdmin}
      setIsLoggedIn={setIsLoggedIn}
    >
      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/login"
          element={
            <Login setIsLoggedIn={setIsLoggedIn} setIsAdmin={setIsAdmin} />
          }
        />

        <Route path="/register" element={<Register />} />

        {/* user dashboard – only for logged-in non-admins */}
        <Route
          path="/dashboard"
          element={isLoggedIn && !isAdmin ? <Dashboard /> : <Navigate to="/" />}
        />

        <Route
          path="/report-lost"
          element={isLoggedIn ? <ReportLost /> : <Navigate to="/login" />}
        />
        <Route
          path="/report-found"
          element={isLoggedIn ? <ReportFound /> : <Navigate to="/login" />}
        />

        <Route path="/items" element={<BrowseItems />} />
        <Route path="/items/:id" element={<ItemDetail />} />

        {/* admin dashboard – only for admin */}
        <Route
          path="/admin"
          element={
            isLoggedIn && isAdmin ? <AdminDashboard /> : <Navigate to="/" />
          }
        />

        <Route path="/about" element={<About />} />
        <Route path="/contactus" element={<ContactUs />} />
      </Routes>
    </Layout>
  );
}

export default App;
