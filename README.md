# CBTMaster - JAMB CBT Examination Platform

A full-stack web application for managing Computer-Based Tests (CBT) for JAMB examinations.

## 📁 Project Structure

```
cbtmaster/
├── frontend/              # React + TypeScript + Vite application
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   └── nginx.conf
├── backend/               # ASP.NET Core 8.0 API
│   ├── JambCbtApi/       # Main API project
│   │   ├── Controllers/
│   │   ├── Services/
│   │   ├── Entities/
│   │   ├── Data/
│   │   └── Program.cs
│   ├── JambCbt.Api.csproj
│   └── Dockerfile
├── docker-compose.yml     # Multi-container orchestration
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- OR Node.js 20+ (for frontend dev)
- OR .NET 8.0 SDK (for backend dev)

### Using Docker Compose (Production)

```bash
docker compose up -d
```

This will start:
- **Frontend**: http://localhost (nginx)
- **Backend API**: http://localhost:5000
- **Database**: SQL Server 2022 (internal)

### Local Development

#### Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`

#### Backend
```bash
cd backend/JambCbtApi
dotnet restore
dotnet run
```
Runs on `https://localhost:7213` or `http://localhost:5085`

## 🏗️ Architecture

### Frontend Stack
- React 18 + TypeScript
- Vite (fast build tool)
- Zustand (state management)
- Shadcn/ui (component library)
- Axios (API client)

### Backend Stack
- ASP.NET Core 8.0
- Entity Framework Core 8.0
- SQL Server 2022
- JWT Authentication
- Swagger/OpenAPI documentation

### Database
- SQL Server 2022
- Entity Framework Code-First migrations
- Auto-seeded with admin users and sample data

## 🔐 Authentication

**Admin Credentials:**
- Email: `admin@jamb.com`
- Password: `Admin@123`

**Student Credentials:**
- Email: `student@example.com`
- Password: `Student@123`

## 📝 Features

### For Students
- Dashboard with available exams
- Exam engine with timer and navigation
- Keyboard shortcuts (A-D for options, N/P for navigation, S to submit)
- Results tracking and performance analytics
- Profile management

### For Admins
- Dashboard with analytics
- Exam management (create, edit, delete)
- Question bank management
- Student management
- Logs and monitoring

## 🔧 Environment Configuration

### Frontend
Update `VITE_API_BASE_URL` in Dockerfile build arg or `.env` file:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Backend
Update connection string in `appsettings.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=JambCbtDb;User Id=sa;Password=YourPassword;"
  }
}
```

### Docker
Database credentials in `docker-compose.yml`:
```yaml
MSSQL_SA_PASSWORD: Princecbttry1
```

## 📦 Deployment

### Docker Build
```bash
# Frontend
docker build -t jamb-frontend:latest frontend/

# Backend
docker build -f backend/JambCbt.Api/Dockerfile -t jamb-api:latest backend/
```

### Docker Compose
```bash
docker compose build
docker compose up -d
```

### Scale Services
```bash
docker compose up -d --scale backend=3
```

## 🐛 Troubleshooting

### Frontend can't reach backend
- Check backend is running: `curl http://localhost:5000/api/health`
- Verify `VITE_API_BASE_URL` in build args
- Check CORS headers in backend

### Database connection failed
- Verify SQL Server container is running: `docker compose ps`
- Check connection string in `appsettings.json`
- Ensure credentials match in `docker-compose.yml`

### Port already in use
```bash
# Find process using port
netstat -ano | findstr :5000

# Free Docker ports
docker system prune
```

## 📚 API Documentation

Once backend is running, visit Swagger UI:
```
http://localhost:5000/swagger/index.html
```

## 🧪 Testing

### Run Frontend Tests
```bash
cd frontend
npm test
```

### Run Backend Tests
```bash
cd backend
dotnet test
```

## 📝 Database Migrations

Apply new migrations:
```bash
cd backend/JambCbtApi
dotnet ef migrations add MigrationName
dotnet ef database update
```

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -am 'Add your feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Create Pull Request

## 📄 License

Proprietary - TECHTUNE I.T SOLUTIONS

## 👥 Support

For issues and questions, create an issue on GitHub.

---

**By TECHTUNE I.T SOLUTIONS**
