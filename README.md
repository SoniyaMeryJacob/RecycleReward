# RecycleRewards ♻️

RecycleRewards is a community recycling management platform that allows residents to schedule waste pickups, earn reward points and redeem simulated rewards.

## Backend Features

- User registration and JWT authentication
- Role-based access (Admin, Resident and Recycling Partner)
- Waste category and reward management
- Pickup creation, acceptance and status tracking
- Waste verification and automatic points calculation
- Wallet balance and transaction history
- Reward redemption and voucher generation
- Admin and resident dashboards
- Search, filtering and pagination

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT
- bcryptjs
- Postman

## Backend Setup

1. Navigate to the backend folder:

   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file using `.env.example` as a reference.

3. Create the administrator account:

   ```bash
   node seedAdmin.js
   ```

4. Start the backend server:

   ```bash
   npm run dev
   ```

   Server: http://127.0.0.1:5000

## API Testing

The Postman collection is available in the `postman` folder.

Import `RecycleRewards.postman_collection.json` into Postman to test the backend APIs. Configure the local credentials before running login requests.

## Project Status

- Requirement Analysis - Completed
- UI/UX Design - Completed
- Database Design - Completed
- Backend Development - Completed
- Frontend Development - Pending
- Deployment - Pending

## Author

Soniya Mery Jacob
