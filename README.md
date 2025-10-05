# 🚀 3D Portfolio - Interactive Developer Showcase

A modern, interactive 3D animated portfolio built with Next.js, featuring customizable cursor effects, project showcases, and comprehensive admin management.

![Portfolio Preview](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)

## ✨ Features

### 🎨 Frontend Features
- **3D Interactive Elements**: Engaging 3D animations and transitions
- **Customizable Cursor Effects**: Dynamic cursor with multiple themes and configurations
- **Responsive Design**: Fully responsive across all devices
- **Dark/Light Mode**: Built-in theme switching
- **Project Showcase**: Interactive project gallery with filtering and search
- **Contact Form**: Integrated contact system with real-time validation
- **Resume Download**: Secure resume management and download

### 🔧 Backend Features
- **RESTful API**: Complete backend API with Express.js
- **Authentication**: JWT-based authentication system
- **Admin Panel**: Comprehensive admin dashboard
- **File Upload**: Secure file upload for projects and resumes
- **Database Management**: MongoDB integration with Mongoose
- **Contact Management**: Full CRUD operations for contact submissions
- **Project Management**: Complete project lifecycle management

### 🛡️ Security & Performance
- **Rate Limiting**: API rate limiting for security
- **Input Validation**: Comprehensive input validation and sanitization
- **CORS Configuration**: Proper CORS setup for cross-origin requests
- **Error Handling**: Robust error handling and logging
- **Environment Configuration**: Secure environment variable management

## 🏗️ Architecture

```
portfolio-3d/
├── src/                    # Next.js frontend
│   ├── app/               # App router pages
│   ├── components/        # React components
│   ├── lib/              # Utility functions and API client
│   └── types/            # TypeScript type definitions
├── backend/              # Express.js backend
│   ├── src/
│   │   ├── controllers/  # Route controllers
│   │   ├── middleware/   # Custom middleware
│   │   ├── models/       # MongoDB models
│   │   ├── routes/       # API routes
│   │   └── scripts/      # Utility scripts
│   └── uploads/          # File uploads directory
└── public/               # Static assets
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB 6+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/JithinGK51/portfo_node.git
   cd portfo_node
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   cd ..
   ```

4. **Environment Setup**
   
   Create `.env` file in the `backend/` directory:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/portfolio-3d
   
   # JWT
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d
   
   # Server
   PORT=5000
   NODE_ENV=development
   
   # Frontend URL
   FRONTEND_URL=http://localhost:3000
   ```

5. **Create demo user**
   ```bash
   cd backend
   node src/scripts/createDemoUser.js
   cd ..
   ```

6. **Start the development servers**
   
   Terminal 1 (Backend):
   ```bash
   cd backend
   npm start
   ```
   
   Terminal 2 (Frontend):
   ```bash
   npm run dev
   ```

7. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Admin Panel: http://localhost:3000/admin

## 🔐 Demo Credentials

- **Email**: `admin@example.com`
- **Password**: `admin123`

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `GET /api/auth/verify` - Verify JWT token

### Project Endpoints
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get project by ID
- `POST /api/projects` - Create new project (Admin)
- `PUT /api/projects/:id` - Update project (Admin)
- `DELETE /api/projects/:id` - Delete project (Admin)

### Contact Endpoints
- `POST /api/contact` - Submit contact form
- `GET /api/contact/admin` - Get all contacts (Admin)
- `PUT /api/contact/admin/:id/status` - Update contact status (Admin)

### Cursor Configuration Endpoints
- `GET /api/cursor` - Get cursor configurations
- `GET /api/cursor/default` - Get default cursor
- `POST /api/cursor` - Create cursor config (Admin)
- `PUT /api/cursor/:id` - Update cursor config (Admin)

## 🎨 Customization

### Cursor Effects
The portfolio includes a comprehensive cursor customization system:
- Multiple cursor themes
- Custom animations
- Interactive effects
- Real-time configuration

### Project Management
- Add/edit/delete projects
- Upload project images
- Set project categories and tags
- Configure project visibility

### Admin Features
- Dashboard with analytics
- User management
- Contact management
- System settings
- Data export capabilities

## 🛠️ Development

### Available Scripts

**Frontend:**
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

**Backend:**
```bash
npm start            # Start production server
npm run dev          # Start development server with nodemon
```

### Code Structure

- **Components**: Modular React components with TypeScript
- **API Client**: Centralized API communication
- **Middleware**: Express.js middleware for authentication and validation
- **Models**: Mongoose schemas for data modeling
- **Routes**: RESTful API route definitions

## 🚀 Deployment

### Frontend (Vercel/Netlify)
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `.next`
4. Deploy

### Backend (Railway/Heroku/DigitalOcean)
1. Set environment variables
2. Configure MongoDB connection
3. Deploy with Node.js buildpack

### Environment Variables for Production
```env
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-jwt-secret
NODE_ENV=production
FRONTEND_URL=your-frontend-url
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Jithin GK**
- GitHub: [@JithinGK51](https://github.com/JithinGK51)
- Portfolio: [Your Portfolio URL]

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- Framer Motion for smooth animations
- MongoDB for the database solution

## 📞 Support

If you have any questions or need help, please:
- Open an issue on GitHub
- Contact me at [your-email@example.com]

---

⭐ **Star this repository if you found it helpful!**