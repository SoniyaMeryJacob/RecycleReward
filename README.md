# RecycleRewards

RecycleRewards is a community recycling management platform
that encourages residents to recycle waste and earn reward points.

## Features

### Admin

- View dashboard statistics
- Manage waste categories and rewards
- Manage recycling partners
- Monitor pickup requests

### Resident

- Register and log in
- Request and track waste pickups
- Earn recycling points
- View wallet and transaction history
- Redeem rewards and receive vouchers

### Recycling Partner

- View available pickup requests
- Accept and complete pickups
- Record actual waste weight

## Tech Stack

- Frontend: React, Vite, CSS
- State Management: Redux Toolkit, RTK Query
- Routing: React Router
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JWT, bcryptjs
- API Testing: Postman
- Version Control: Git, GitHub

## Getting Started

### Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure
the environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Start the backend:

```bash
npm run dev
```

### Frontend

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://127.0.0.1:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## API Testing

Import the Postman collection available in the `postman` folder.

## Project Highlights

- Role-based authentication and authorization
- Responsive user interface
- REST API integration
- Automated reward points calculation
- Centralized state management and API caching
- Pickup status tracking and pagination

## Author

Soniya Mery Jacob
