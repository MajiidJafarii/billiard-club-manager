import axios from "axios"


export interface LoginRequest {
  email: string
  password: string
}


export interface LoginResponse {
  access: string
  refresh: string
}


export async function login(
  data: LoginRequest,
) {
  const response =
    await axios.post<LoginResponse>(
      "/api/auth/jwt/create/",
      data,
    )

  return response.data
}
