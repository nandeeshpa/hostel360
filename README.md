# Smart Hostel Management System

A comprehensive hostel management system with role-based access control, database integration, and 11 different modules for students, wardens, and parents.

## Features

### Role-Based Access Control
- **Students**: Can access leave management, mission entry, complaint tracker, mess feedback, digital ID, emergency alerts, notice board, peer help, and lost & found
- **Wardens**: Can access leave management, attendance monitoring, complaint tracker, emergency alerts, notice board, daily checklist, and lost & found
- **Parents**: Can access leave management, attendance monitoring, mess feedback, emergency alerts, and notice board

### Database Integration
- SQLite database for data persistence
- JWT authentication for secure access
- Real-time data synchronization
- Role-based data filtering

### Key Modules
1. **Leave Management**: Students can apply for leave, wardens can approve/reject
2. **Peer Help**: Students can ask for help and offer assistance
3. **Lost & Found**: Report and track lost/found items
4. **Emergency Alerts**: Report and manage emergency situations
5. **Notice Board**: Post and view important notices
6. **Mess Feedback**: Provide feedback on hostel food
7. **Digital ID**: Manage student IDs and gate passes
8. **Attendance Monitoring**: Track student attendance
9. **Complaint Tracker**: Submit and track complaints
10. **Mission Entry**: QR code-based entry/exit tracking
11. **Daily Checklist**: Manage daily tasks and responsibilities

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the backend server**
   ```bash
   npm run server
   ```
   This will start the Express server on port 3001 with SQLite database.

4. **Start the frontend development server**
   ```bash
   npm run dev
   ```
   This will start the React development server on port 5173.

5. **Or run both simultaneously**
   ```bash
   npm run dev:full
   ```

### Default Login Credentials

The system comes with pre-configured users for testing:

#### Student Account
- **Email**: student@hostel.com
- **Password**: password123
- **Role**: Student
- **Access**: Leave management, peer help, lost & found, etc.

#### Warden Account
- **Email**: warden@hostel.com
- **Password**: password123
- **Role**: Warden
- **Access**: All student modules + approval capabilities

#### Parent Account
- **Email**: parent@hostel.com
- **Password**: password123
- **Role**: Parent
- **Access**: Limited modules to monitor their child

## Database Schema

### Users Table
- id (Primary Key)
- name
- email (Unique)
- password (Hashed)
- role (student/warden/parent)
- hostelBlock
- roomNumber
- childName
- registerNumber
- created_at

### Leave Requests Table
- id (Primary Key)
- studentId (Foreign Key)
- studentName
- reason
- fromDate
- toDate
- status (pending/approved/rejected)
- appliedDate
- type
- description
- created_at

### Help Requests Table
- id (Primary Key)
- title
- description
- category
- postedBy
- postedDate
- status (open/helping/resolved/solved)
- responses
- helpfulVotes
- isUrgent
- contactNumber
- contactEmail
- helpedBy
- created_at

### Lost & Found Items Table
- id (Primary Key)
- title
- description
- category
- type (lost/found)
- location
- dateReported
- reportedBy
- contactPhone
- contactEmail
- status (active/claimed/returned/completed)
- created_at

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration

### Leave Management
- `GET /api/leave-requests` - Get leave requests (role-filtered)
- `POST /api/leave-requests` - Create leave request (students only)
- `PUT /api/leave-requests/:id` - Update leave request status (wardens only)

### Peer Help
- `GET /api/help-requests` - Get help requests
- `POST /api/help-requests` - Create help request
- `PUT /api/help-requests/:id` - Update help request status

### Lost & Found
- `GET /api/lost-found` - Get lost/found items
- `POST /api/lost-found` - Report lost/found item
- `PUT /api/lost-found/:id` - Update item status

## Role-Based Features

### Students
- Apply for leave requests
- Post help requests
- Report lost/found items
- Submit complaints
- View notices
- Access digital ID features

### Wardens
- Approve/reject leave requests
- Monitor attendance
- Manage complaints
- Post notices
- Oversee daily checklists
- Handle emergency alerts

### Parents
- View their child's leave requests
- Monitor attendance
- Provide mess feedback
- View notices
- Access emergency alerts

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- CORS protection
- SQL injection prevention

## Development

### Project Structure
```
project/
├── src/
│   ├── components/     # Reusable components
│   ├── contexts/       # React contexts
│   ├── pages/          # Page components
│   └── ...
├── server/
│   └── index.js        # Express server
├── database.sqlite     # SQLite database
└── package.json
```

### Adding New Features
1. Create database table in `server/index.js`
2. Add API endpoints
3. Update frontend components
4. Add role permissions in `AuthContext.tsx`

## Troubleshooting

### Common Issues

1. **Server not starting**
   - Check if port 3001 is available
   - Ensure all dependencies are installed

2. **Database errors**
   - Check if `server/database.sqlite` file exists
   - Verify database permissions

3. **Authentication issues**
   - Clear browser localStorage
   - Check JWT token expiration

4. **CORS errors**
   - Ensure backend server is running on port 3001
   - Check CORS configuration in server

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
