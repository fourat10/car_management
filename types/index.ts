export interface Brand {
  id: string
  name: string
  country: string
  foundedYear: number
  logoUrl?: string
  cars?: Car[]
}

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  city?: string
  role?: string
  cars?: Car[]
  reviews?: Review[]
}

export interface Car {
  id: string
  model: string
  year: number
  fuelType: string
  price: number
  color?: string
  mileage?: number
  status: string
  imageUrl?: string
  brand?: Brand
  user?: User
  reviews?: Review[]
}

export interface Review {
  id: string
  rating: number
  comment: string
  createdAt: string
  car?: Car
  user?: User
}

export interface AuthResult {
  success: boolean
  message: string
  token?: string
}
