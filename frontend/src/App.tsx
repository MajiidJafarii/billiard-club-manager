import {
  BarChart3,
} from "lucide-react"

import {
  Link,
  Navigate,
  Route,
  Routes,
} from "react-router-dom"

import {
  ProtectedRoute,
} from "@/app/protected-route"

import {
  useAuthUsersMeRetrieve,
} from "@/shared/api/generated/api"

import {
  DashboardPage,
} from "@/pages/dashboard/dashboard-page"

import {
  LoginPage,
} from "@/pages/login/login-page"

import {
  ReportsPage,
} from "@/pages/reports/reports-page"


function ReportsShortcut() {
  const {
    data: user,
  } = useAuthUsersMeRetrieve()


  if (
    user?.role !== "manager"
  ) {
    return null
  }


  return (
    <Link
      to="/reports"
      className="
        fixed
        bottom-4
        left-4
        z-40

        flex
        items-center
        gap-2

        rounded-2xl
        bg-primary
        px-4
        py-3

        text-sm
        font-bold
        text-primary-foreground

        shadow-xl
        shadow-black/10

        transition-all

        hover:-translate-y-0.5
        hover:shadow-2xl

        active:scale-95

        sm:bottom-6
        sm:left-6
        sm:px-5
      "
    >
      <BarChart3
        className="size-5"
      />

      <span>
        گزارش مالی
      </span>
    </Link>
  )
}


function DashboardRoute() {
  return (
    <>
      <DashboardPage />

      <ReportsShortcut />
    </>
  )
}


function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <LoginPage />
        }
      />

      <Route
        element={
          <ProtectedRoute />
        }
      >
        <Route
          path="/"
          element={
            <DashboardRoute />
          }
        />

        <Route
          path="/reports"
          element={
            <ReportsPage />
          }
        />
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />
    </Routes>
  )
}


export default App
