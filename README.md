# QuickShare - File Sharing App
## Java Spring Boot + React + PostgreSQL

A secure file sharing application with a Java Spring Boot backend, React frontend, and PostgreSQL database.

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌────────────┐
│   React     │────▶ │ Spring Boot  │────▶ │ PostgreSQL │
│  Frontend   │      │   Backend    │      │  Database  │
│  (Port 3000)│      │  (Port 8080) │      │ (Port 5432)│
└─────────────┘      └──────────────┘      └────────────┘
```

## 📁 Project Structure

```
quickshare/
├── backend/                    # Spring Boot application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/quickshare/
│   │   │   │   ├── QuickShareApplication.java
│   │   │   │   ├── controller/
│   │   │   │   │   └── FileController.java
│   │   │   │   ├── service/
│   │   │   │   │   └── FileService.java
│   │   │   │   ├── model/
│   │   │   │   │   └── FileEntity.java
│   │   │   │   ├── repository/
│   │   │   │   │   └── FileRepository.java
│   │   │   │   └── dto/
│   │   │   │       ├── UploadRequest.java
│   │   │   │       ├── UploadResponse.java
│   │   │   │       ├── DownloadResponse.java
│   │   │   │       └── ErrorResponse.java
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   ├── pom.xml
│   └── Dockerfile
├── frontend/                   # React application
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- (Optional) Java 17+ & Maven for local development
- (Optional) Node.js 18+ for local frontend development

### 1. Clone & Setup

```bash
git clone <your-repo-url>
cd quickshare
cp .env.example .env
```

### 2. Configure Environment

Edit `.env` file:
```env
DB_PASSWORD=your_secure_password
```

### 3. Start with Docker

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080/api
- **Database**: localhost:5432

## 🛠️ Local Development

### Backend (Spring Boot)

```bash
cd backend

# Run with Maven
./mvnw spring-boot:run

# Or build and run
./mvnw clean package
java -jar target/*.jar
```

Backend will be available at: http://localhost:8080

### Frontend (React)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Frontend will be available at: http://localhost:3000

## 📡 API Endpoints

### Upload File
```http
POST /api/upload
Content-Type: application/json

{
  "filename": "document.pdf",
  "fileType": "application/pdf",
  "fileSize": 12345,
  "fileData": "data:application/pdf;base64,..."
}

Response:
{
  "success": true,
  "code": "123456"
}
```

### Download File
```http
GET /api/download/{code}

Response:
{
  "success": true,
  "filename": "document.pdf",
  "fileType": "application/pdf",
  "fileSize": 12345,
  "fileData": "data:application/pdf;base64,..."
}
```

### Health Check
```http
GET /api/health

Response:
{
  "status": "healthy",
  "database": "connected"
}
```

## 🗄️ Database Schema

The Spring Boot application automatically creates the table using JPA:

```sql
CREATE TABLE files (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(6) UNIQUE NOT NULL,
    filename VARCHAR(255) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    file_data TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL,
    downloaded BOOLEAN NOT NULL DEFAULT false
);
```

## 🌐 Deployment

### Deploy to Render.com

#### 1. Backend (Spring Boot)

1. Push your code to GitHub
2. Go to [render.com](https://render.com)
3. Create **PostgreSQL Database**
   - Name: `quickshare-db`
   - Copy the Internal Database URL
4. Create **Web Service**
   - Repository: Your GitHub repo
   - Root Directory: `backend`
   - Build Command: `mvn clean package -DskipTests`
   - Start Command: `java -jar target/*.jar`
   - Environment Variables:
     ```
     DB_HOST=<from-render-db-url>
     DB_PORT=5432
     DB_NAME=fileshare_db
     DB_USER=<from-render-db-url>
     DB_PASSWORD=<from-render-db-url>
     ```

#### 2. Frontend (React)

1. Create another **Web Service**
   - Repository: Your GitHub repo
   - Root Directory: `frontend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm run preview` or use static site
   - Environment Variable:
     ```
     VITE_API_URL=https://your-backend.onrender.com/api
     ```

### Deploy to Railway.app

1. Push to GitHub
2. Create new project on [railway.app](https://railway.app)
3. Add PostgreSQL database
4. Deploy backend:
   - Select `backend` directory
   - Railway auto-detects Spring Boot
5. Deploy frontend:
   - Select `frontend` directory
   - Railway auto-detects Vite

### Self-Hosted with Docker

```bash
# On your server
git clone <your-repo>
cd quickshare
cp .env.example .env
nano .env  # Set your password

docker-compose up -d
```

Configure reverse proxy (nginx):
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
    }

    location /api {
        proxy_pass http://localhost:8080;
    }
}
```

## 🔧 Technology Stack

### Backend
- **Java 17**
- **Spring Boot 3.2**
- **Spring Data JPA**
- **PostgreSQL Driver**
- **Lombok**
- **Maven**

### Frontend
- **React 18**
- **Vite**
- **Tailwind CSS**
- **Lucide React** (icons)

### Infrastructure
- **PostgreSQL 15**
- **Docker & Docker Compose**
- **Nginx** (production frontend)

## 📝 Environment Variables

### Backend (application.properties)
```properties
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fileshare_db
DB_USER=fileshare_user
DB_PASSWORD=your_password
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8080/api
```

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# View database logs
docker logs quickshare_db

# Connect to database
docker exec -it quickshare_db psql -U fileshare_user -d fileshare_db
```

### Backend Not Starting
```bash
# Check backend logs
docker logs quickshare_backend

# Test database connectivity
docker exec -it quickshare_backend curl localhost:8080/api/health
```

### Frontend Not Loading
```bash
# Check frontend logs
docker logs quickshare_frontend

# Rebuild frontend
docker-compose up -d --build frontend
```

### Port Conflicts
```bash
# Check what's using the port
sudo lsof -i :3000
sudo lsof -i :8080
sudo lsof -i :5432

# Change ports in docker-compose.yml
```

## 🔒 Security Notes

⚠️ **Important for Production:**

1. Change default database password
2. Enable HTTPS/SSL
3. Add rate limiting
4. Implement authentication
5. Validate file types
6. Use environment variables for all secrets
7. Set up CORS properly
8. Add request size limits
9. Implement logging and monitoring

## 📦 Building for Production

### Backend JAR
```bash
cd backend
mvn clean package
# JAR will be in target/ directory
```

### Frontend Build
```bash
cd frontend
npm run build
# Static files will be in dist/ directory
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
mvn test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

MIT License

## 🆘 Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review logs: `docker-compose logs -f`

---

Made with ❤️ using Spring Boot, React, and PostgreSQL
