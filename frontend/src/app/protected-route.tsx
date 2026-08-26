import {
  Navigate,
  Outlet,
} from "react-router-dom"

import {
  isAuthenticated,
} from "@/features/auth/model/token-storage"


export function ProtectedRoute() {
  if (!isAuthenticated()) {
    return (
      <Navigate
        to="/login"
        replace
      />
    )
  }

  return <Outlet />
}
