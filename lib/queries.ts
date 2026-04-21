import { gql } from "./graphql-client"

// ─── Auth ──────────────────────────────────────────────────
export const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    login(input: { email: $email, password: $password }) {
      success message token
    }
  }
`

export const REGISTER_MUTATION = gql`
  mutation Register($name: String!, $email: String!, $password: String!, $phone: String, $city: String) {
    register(input: { name: $name, email: $email, password: $password, phone: $phone, city: $city }) {
      success message token
    }
  }
`

// ─── Brands ────────────────────────────────────────────────
export const GET_BRANDS = gql`
  query GetBrands {
    brands {
      id name country foundedYear logoUrl
      cars { id model year price status }
    }
  }
`

export const ADD_BRAND = gql`
  mutation AddBrand($name: String!, $country: String!, $foundedYear: Int!, $logoUrl: String) {
    addBrand(input: { name: $name, country: $country, foundedYear: $foundedYear, logoUrl: $logoUrl }) {
      id name country foundedYear logoUrl
    }
  }
`

export const UPDATE_BRAND = gql`
  mutation UpdateBrand($id: UUID!, $name: String!, $country: String!, $foundedYear: Int!, $logoUrl: String) {
    updateBrand(id: $id, input: { name: $name, country: $country, foundedYear: $foundedYear, logoUrl: $logoUrl }) {
      id name country foundedYear logoUrl
    }
  }
`

export const DELETE_BRAND = gql`
  mutation DeleteBrand($id: UUID!) {
    deleteBrand(id: $id)
  }
`

// ─── Cars ──────────────────────────────────────────────────
export const GET_CARS = gql`
  query GetCars {
    cars {
      id model year fuelType price color mileage status imageUrl
      brand { id name country }
      user  { id name email }
      reviews { id rating comment }
    }
  }
`

export const ADD_CAR = gql`
  mutation AddCar($model: String!, $year: Int!, $fuelType: String!, $price: Decimal!, $brandId: UUID!, $userId: UUID, $color: String, $mileage: Int, $status: String, $imageUrl: String) {
    addCar(input: { model: $model, year: $year, fuelType: $fuelType, price: $price, brandId: $brandId, userId: $userId, color: $color, mileage: $mileage, status: $status, imageUrl: $imageUrl }) {
      id model year fuelType price color mileage status imageUrl
      brand { id name } user { id name }
    }
  }
`

export const UPDATE_CAR_STATUS = gql`
  mutation UpdateCarStatus($id: UUID!, $status: String!) {
    updateCarStatus(id: $id, status: $status) {
      id model status
    }
  }
`

export const DELETE_CAR = gql`
  mutation DeleteCar($id: UUID!) {
    deleteCar(id: $id)
  }
`

// ─── Users ─────────────────────────────────────────────────
export const GET_USERS = gql`
  query GetUsers {
    users {
      id name email phone city role
      cars { id model year status }
      reviews { id rating comment }
    }
  }
`

export const DELETE_USER = gql`
  mutation DeleteUser($id: UUID!) {
    deleteUser(id: $id)
  }
`

// ─── Reviews ───────────────────────────────────────────────
export const GET_REVIEWS = gql`
  query GetReviews {
    reviews {
      id rating comment createdAt
      car  { id model brand { name } }
      user { id name email }
    }
  }
`

export const ADD_REVIEW = gql`
  mutation AddReview($carId: UUID!, $userId: UUID!, $rating: Int!, $comment: String!) {
    addReview(input: { carId: $carId, userId: $userId, rating: $rating, comment: $comment }) {
      id rating comment createdAt
      car  { id model }
      user { id name }
    }
  }
`

export const DELETE_REVIEW = gql`
  mutation DeleteReview($id: UUID!) {
    deleteReview(id: $id)
  }
`
