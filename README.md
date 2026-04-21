# CarManagement Frontend

A modern, full-featured car fleet management platform built with **Next.js 14**, **React 18**, and **GraphQL**. Features real-time event streaming, JWT authentication, and a sleek dark-themed UI.

## 🚀 Tech Stack

| Technology          | Version | Purpose                         |
| ------------------- | ------- | ------------------------------- |
| **Next.js**         | 14.2.0  | React framework with App Router |
| **React**           | 18      | UI library                      |
| **TypeScript**      | 5       | Type safety                     |
| **Tailwind CSS**    | 3.4.1   | Styling                         |
| **GraphQL**         | 16.8.1  | API queries/mutations           |
| **graphql-request** | 6.1.0   | GraphQL client                  |
| **Zustand**         | 4.5.2   | State management                |
| **React Hook Form** | 7.51.3  | Form handling                   |
| **React Hot Toast** | 2.4.1   | Notifications                   |
| **Lucide React**    | 0.378.0 | Icons                           |

## 📋 Features

- ✅ **JWT Authentication** - Login/Register with token-based auth
- ✅ **Protected Routes** - Automatic redirects based on auth status
- ✅ **Dashboard** - Real-time stats dashboard with fleet overview
- ✅ **Fleet Management** - Full CRUD for cars, brands, users, reviews
- ✅ **Live Events** - WebSocket-based real-time event streaming
- ✅ **Dark Theme** - Modern dark UI with brand colors
- ✅ **Responsive Design** - Mobile-friendly layouts
- ✅ **Error Handling** - Toast notifications for all operations
- ✅ **Persistent Auth** - Tokens stored in localStorage with expiration validation

## 🛠️ Setup & Installation

### Prerequisites

- **Node.js 18+**
- **npm** or **yarn**
- **Backend GraphQL API** running (see [Backend URL Configuration](#backend-url-configuration))

### Installation Steps

1. **Clone the repository:**

   ```bash
   cd car-management-frontend/car-management
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **(Optional) Configure environment:**

   Create a `.env.local` file:

   ```env
   NEXT_PUBLIC_GRAPHQL_URL=http://development.eba-4jk3b9h2.us-west-2.elasticbeanstalk.com/graphql
   ```

   If not set, defaults to the AWS Elastic Beanstalk URL above.

4. **Run development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 Available Commands

```bash
npm run dev      # Start development server with hot reload
npm run build    # Build for production
npm run start    # Start production server
```

## 🔧 Backend URL Configuration

The GraphQL endpoint is configured in [lib/graphql-client.ts](lib/graphql-client.ts):

```typescript
const ENDPOINT =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ||
  "http://development.eba-4jk3b9h2.us-west-2.elasticbeanstalk.com/graphql";
```

### To change the backend URL:

1. Create/update `.env.local`:

   ```env
   NEXT_PUBLIC_GRAPHQL_URL=your-backend-url-here/graphql
   ```

2. Restart the dev server:
   ```bash
   npm run dev
   ```

## 📂 Project Structure

```
app/                    # Next.js App Router pages
├── layout.tsx          # Root layout with Toaster
├── page.tsx            # Home (redirects to login/dashboard)
├── login/              # Login page
├── register/           # Registration page
├── dashboard/          # Fleet statistics dashboard
├── cars/               # Car management (CRUD)
├── brands/             # Brand management (CRUD)
├── users/              # User management
├── reviews/            # Reviews listing
└── events/             # Live event streaming

components/
├── AuthGuard.tsx       # Route protection wrapper
├── Sidebar.tsx         # Navigation sidebar + user menu
└── Modal.tsx           # Reusable modal component

lib/
├── graphql-client.ts   # GraphQL client setup
├── auth-store.ts       # Zustand auth store with JWT handling
└── queries.ts          # All GraphQL mutations & queries

types/
└── index.ts            # TypeScript interfaces (Car, Brand, User, Review, etc.)
```

## 🔐 Authentication Flow

1. **Login/Register**: Submit credentials via GraphQL mutation
2. **JWT Parsing**: Token decoded to extract user claims
3. **State Storage**: Token + user data persisted to localStorage via Zustand
4. **Auto-Validation**: Checks token expiration on app load
5. **Protected Routes**: `AuthGuard` wrapper redirects unauthenticated users to `/login`
6. **Authorization**: Bearer token sent in every request header

### JWT Claims (ASP.NET format):

```
http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier  → User ID
http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name            → User Name
http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress    → Email
http://schemas.microsoft.com/ws/2008/06/identity/claims/role          → Role
```

## 🌐 API Integration

All requests use GraphQL via [graphql-request](https://github.com/jasonkuhrt/graphql-request):

```typescript
const client = getClient(token); // Create client with auth header
const data = await client.request(QUERY, variables); // Execute mutation/query
```

### Example: Login

```typescript
const client = getClient();
const data = await client.request(LOGIN_MUTATION, { email, password });
const token = data.login.token;
```

### Example: Fetch Cars

```typescript
const client = getClient(token);
const { cars } = await client.request(GET_CARS);
```

## 🎨 Styling & Theme

- **Color Scheme**: Dark theme (`surface-950`, `surface-900`, `surface-800`)
- **Brand Color**: `brand-500` (primary actions)
- **Accent Colors**: Emerald, Amber, Purple, Pink, Yellow
- **Fonts**: DM Serif Display (headers), DM Sans (body), DM Mono (code)
- **Components**: Pre-styled Tailwind classes (`.card`, `.btn-primary`, `.input`, `.badge-*`)

See [app/globals.css](app/globals.css) for component definitions.

## 📊 Key Pages

### Dashboard (`/dashboard`)

- Fleet overview with statistics
- Total cars, available cars, brands, users, reviews
- Average rating calculation

### Cars (`/cars`)

- List all cars with images
- Filter by status (disponible, vendu, réservé)
- Add/edit/delete cars
- Update car status

### Brands (`/brands`)

- Manage car brands
- CRUD operations

### Users (`/users`)

- View registered users
- Delete users

### Reviews (`/reviews`)

- View all reviews
- Car and user information
- Rating and comments

### Live Events (`/events`)

- Real-time WebSocket event streaming
- Subscribe to all mutations (CarCreated, CarUpdated, etc.)
- Filter events by category
- Connection status indicator

## ⚡ Performance

- Batch GraphQL queries with `Promise.all()`
- Persistent state with Zustand
- Automatic re-renders on data changes
- WebSocket subscriptions for live updates

## 🔒 Security Notes

✅ **Implemented:**

- JWT token validation on login and rehydration
- Token expiration checks
- Bearer authentication header

⚠️ **Considerations:**

- Tokens stored in localStorage (XSS vulnerable; consider HttpOnly cookies for production)
- Input validation relies on backend
- No CSRF protection (assumed backend handles)

## 🐛 Troubleshooting

### "Connection failed. Is your backend running?"

- Ensure backend is running at the configured GraphQL URL
- Check `NEXT_PUBLIC_GRAPHQL_URL` environment variable

### WebSocket connection errors

- Verify backend supports `graphql-transport-ws` protocol
- Check subscriptions are defined on backend

### Duplicate events on mutations

- Fixed in [app/events/page.tsx](app/events/page.tsx) - WebSocket initializations controlled by `initializedRef`

### Auth token not persisting

- Check browser's localStorage is enabled
- Verify token expiration is valid

## 📝 Customization

### Change GraphQL Endpoint

Edit `.env.local`:

```env
NEXT_PUBLIC_GRAPHQL_URL=your-backend-url/graphql
```

### Modify Colors/Theme

Edit [app/globals.css](app/globals.css) and [tailwind.config.js](tailwind.config.js)

### Add New Pages

1. Create folder in `app/` (e.g., `app/settings/`)
2. Add `page.tsx`
3. Wrap with `AuthGuard` if protected
4. Add navigation link in [components/Sidebar.tsx](components/Sidebar.tsx)

## 📚 GraphQL Queries & Mutations

All GraphQL operations defined in [lib/queries.ts](lib/queries.ts):

**Auth:**

- `LOGIN_MUTATION` - User login
- `REGISTER_MUTATION` - User registration

**Cars:**

- `GET_CARS` - Fetch all cars
- `ADD_CAR` - Create new car
- `UPDATE_CAR_STATUS` - Update car status
- `DELETE_CAR` - Delete car

**Brands:**

- `GET_BRANDS` - Fetch all brands
- `ADD_BRAND` - Create brand
- `UPDATE_BRAND` - Update brand
- `DELETE_BRAND` - Delete brand

**Users:**

- `GET_USERS` - Fetch all users
- `DELETE_USER` - Delete user

**Reviews:**

- `GET_REVIEWS` - Fetch all reviews
- `ADD_REVIEW` - Create review
- `DELETE_REVIEW` - Delete review

## 🚢 Deployment

### Vercel (Recommended for Next.js)

```bash
npm install -g vercel
vercel
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm install && npm run build
EXPOSE 3000
CMD ["npm", "run", "start"]
```

### Environment Variables for Production

- `NEXT_PUBLIC_GRAPHQL_URL` - Production GraphQL endpoint URL

## 📄 License

MIT

## 👥 Support

For issues or questions, refer to the backend GraphQL schema and ensure your backend is compatible with the defined queries and mutations.

---

**Built with ❤️ for fleet management**
