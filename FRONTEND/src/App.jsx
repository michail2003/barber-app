import { Routes, Route } from "react-router-dom";
import { UserNav } from './components/UserNav';
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./Pages/Home";
import Dashboard from "./Pages/Admin/Dashboard";
import Manage_Rewards from "./Pages/Admin/Manage_Rewards";
import BarberShop from "./Pages/Shop/Barber_Shop";
import Barber from "./Pages/Shop/Barber";
import StaffDetails from "./Pages/Shop/StaffDetails";
import Register from "./Pages/Register";
import Login from "./Pages/Login"
import Test from './Pages/Test'
import Favourites from "./Pages/Favourites";
import Rewards from "./Pages/Rewards";
import ShopStats from "./Pages/Shop/ShopStats";
import Reservations from "./Pages/Shop/Reservations";
import Edit_Shop from "./Pages/Shop/Edit_Shop";
import Request_window from "./components/Request_window";
import axios from "axios";
import User_not_found from "./components/User_not_found";
import { use, useEffect, useState } from "react";
import { ProtectedButton } from "../src/components/ProtectedButton";




// Global interceptor: automatically fixes localhost for your phone without touching your 8 files
axios.interceptors.request.use((config) => {
  if (config.url && config.url.includes('localhost:5000')) {
    // If you are accessing the frontend via ngrok, use the public backend URL
    if (window.location.hostname.includes('ngrok')) {
      config.url = config.url.replace('http://localhost:5000', 'https://renegade-overtime-refurnish.ngrok-free.dev');
    } else {
      // Otherwise, keep it dynamic for local Wi-Fi or laptop development
      config.url = config.url.replace('localhost', window.location.hostname);
    }
  }
  return config;
});
function App() {
  const token = localStorage.getItem('token');
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  return (
    <>
      <User_not_found />
      <UserNav />

      <ProtectedButton roles={['barber_admin', 'barber']}>
        <Request_window />
      </ProtectedButton>


      <Routes>

        <Route path='/' element={<Home />} />
        <Route path='/Favourites' element={<Favourites />} />
        <Route path='/Rewards' element={<Rewards />} />

        <Route path='/admin/dashboard' element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Dashboard />
          </ProtectedRoute>
        }
        />

        <Route path='/admin/rewards' element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Manage_Rewards />
          </ProtectedRoute>
        }
        />

        <Route path='/:slug' element={<BarberShop />} />
        <Route path='/add-barber' element={<ProtectedRoute allowedRoles={['barber_admin', 'admin']}>
          <Barber />
        </ProtectedRoute>} />

        <Route path='/register/user' element={<Register />} />
        <Route path='/login/user' element={<Login />} />
        <Route path='/test' element={<Test />} />

        <Route path=':barberID/reservations' element={
          <ProtectedRoute allowedRoles={['barber_admin', 'barber']}>
            <Reservations />
          </ProtectedRoute>} />

        <Route
          path="/staff/details"
          element={
            <ProtectedRoute allowedRoles={['barber_admin', 'barber']}>
              <StaffDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/shop/statistics"
          element={
            <ProtectedRoute allowedRoles={['barber_admin', 'barber']}>
              <ShopStats />
            </ProtectedRoute>
          }
        />

        <Route path='/edit-shop' element={<ProtectedRoute allowedRoles={['barber_admin', 'admin']}>
          <Edit_Shop />
        </ProtectedRoute>} />
      </Routes>
    </>
  )

}

export default App
