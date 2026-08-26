import axios from "axios"

import {
  clearTokens,
  getAccessToken,
} from "@/features/auth/model/token-storage"


axios.interceptors.request.use(
  (config) => {
    const token = getAccessToken()

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`
    }

    return config
  },
)


axios.interceptors.response.use(
  (response) => response,

  (error) => {
    const status =
      error.response?.status

    const url =
      error.config?.url ?? ""

    const isLoginRequest =
      url.includes(
        "/api/auth/jwt/create/",
      )

    if (
      status === 401
      && !isLoginRequest
    ) {
      clearTokens()

      if (
        window.location.pathname
        !== "/login"
      ) {
        window.location.href =
          "/login"
      }
    }

    return Promise.reject(error)
  },
)


export { axios }
