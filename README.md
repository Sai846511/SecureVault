# 🔐 SecureVault — Password Manager Web Application

A full-stack password manager with AES-256 encryption, JWT authentication, and a React.js frontend.

## Tech Stack
- **Frontend**: React.js, CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Security**: AES-256 Encryption, JWT, bcrypt

## Features
- User registration & login with JWT authentication
- AES-256 encrypted password storage
- Password strength analyzer
- Auto-generate secure passwords
- Copy to clipboard functionality
- Responsive UI

## Project Structure
```
securevault/
├── backend/
│   ├── models/         # MongoDB schemas
│   ├── routes/         # API routes
│   ├── middleware/     # Auth middleware
│   └── server.js
├── frontend/
│   └── src/
│       ├── App.js
│       ├── App.css
│       └── index.js
└── README.md
```

## Setup & Run

### Backend
```bash
cd backend
npm install
# Create .env file:
# MONGO_URI=your_mongodb_connection_string
# JWT_SECRET=your_jwt_secret_key
# ENCRYPTION_KEY=your_32_char_encryption_key
node server.js
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## API Endpoints
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login & get JWT |
| GET | /api/vault | Get all passwords |
| POST | /api/vault | Add new password |
| DELETE | /api/vault/:id | Delete a password |
