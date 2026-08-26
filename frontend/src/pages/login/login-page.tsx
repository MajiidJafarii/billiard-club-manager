import {
  type FormEvent,
  useState,
} from "react"

import {
  Navigate,
  useNavigate,
} from "react-router-dom"

import {
  Alert,
  AlertDescription,
} from "@/shared/ui/alert"

import {
  Button,
} from "@/shared/ui/button"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card"

import {
  Input,
} from "@/shared/ui/input"

import {
  Label,
} from "@/shared/ui/label"

import {
  login,
} from "@/features/auth/api/login"

import {
  isAuthenticated,
  saveTokens,
} from "@/features/auth/model/token-storage"


export function LoginPage() {
  const navigate = useNavigate()

  const [email, setEmail] =
    useState("")

  const [password, setPassword] =
    useState("")

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState("")


  if (isAuthenticated()) {
    return (
      <Navigate
        to="/"
        replace
      />
    )
  }


  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setError("")
    setLoading(true)

    try {
      const result = await login({
        email,
        password,
      })

      saveTokens(
        result.access,
        result.refresh,
      )

      navigate(
        "/",
        {
          replace: true,
        },
      )
    } catch {
      setError(
        "ایمیل یا رمز عبور صحیح نیست.",
      )
    } finally {
      setLoading(false)
    }
  }


  return (
    <main
      className="
        flex min-h-screen
        items-center justify-center
        bg-neutral-950
        p-4
      "
    >
      <Card
        className="
          w-full max-w-md
        "
      >
        <CardHeader>
          <CardTitle
            className="
              text-2xl
            "
          >
            مدیریت باشگاه بیلیارد
          </CardTitle>

          <CardDescription>
            برای ورود به سیستم اطلاعات
            حساب خود را وارد کنید.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            className="space-y-5"
            onSubmit={handleSubmit}
          >
            {error && (
              <Alert
                variant="destructive"
              >
                <AlertDescription>
                  {error}
                </AlertDescription>
              </Alert>
            )}

            <div
              className="space-y-2"
            >
              <Label
                htmlFor="email"
              >
                ایمیل
              </Label>

              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(
                    event.target.value,
                  )
                }
                placeholder="manager@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div
              className="space-y-2"
            >
              <Label
                htmlFor="password"
              >
                رمز عبور
              </Label>

              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value,
                  )
                }
                autoComplete="current-password"
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading
                ? "در حال ورود..."
                : "ورود"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
