# 🎓 Rahaal - Study In Egypt Portal
### A Premium Multilingual Student Admissions & Consultation Platform

[![Framework](https://img.shields.io/badge/.NET-8.0-blueviolet.svg?style=flat-square)](https://dotnet.microsoft.com/download)
[![Database](https://img.shields.io/badge/Database-SQL%20Server-red.svg?style=flat-square)](https://www.microsoft.com/sql-server)
[![Web Server](https://img.shields.io/badge/Web%20Server-Nginx-green.svg?style=flat-square)](https://nginx.org)
[![Docker](https://img.shields.io/badge/Container-Docker-blue.svg?style=flat-square)](https://www.docker.com)
[![Messaging](https://img.shields.io/badge/SMS%2FWhatsApp-Twilio-orange.svg?style=flat-square)](https://www.twilio.com)

**Rahaal - Study In Egypt Portal** is a high-performance, secure, and production-ready ASP.NET Core MVC application developed for **Rahaal Human Resources Company**. The platform is designed to streamline and automate university admission applications, consulting services, and documents processing for international students aiming to pursue undergraduate or postgraduate studies at accredited Egyptian higher education institutions.

---

## 🗺️ Table of Contents
1. [Key Features](#-key-features)
2. [Architectural Overview](#-architectural-overview)
3. [Folder Structure](#-folder-structure)
4. [Database & Schema Design](#-database--schema-design)
5. [Core Services & Integrations](#-core-services--integrations)
6. [Deployment Configurations](#-deployment-configurations)
7. [Getting Started & Local Development](#-getting-started--local-development)
8. [Production Setup Guide](#-production-setup-guide)

---

## ✨ Key Features

*   **🌐 Comprehensive Multilingual Architecture**
    *   Full support for Arabic (`ar`), English (`en`), and French (`fr`) locales.
    *   Dynamic localized routing (`/{culture}/{controller}/{action}`).
    *   Automatic translation layer utilizing **Azure Translator Text API** and **LibreTranslate** with a 14-day local `MemoryCache` to optimize third-party API usage.
*   **🛡️ Granular Admin & Sub-Admin Permission System**
    *   Role hierarchy supporting Super-Admins and Sub-Admins.
    *   Action-level permissions mapped to specific system modules (e.g., Applications, Users, Gallery, Messages) allowing fine-grained control (`Read`, `Write`, `Update`, `Delete`).
*   **📝 Security & Audit Log Tracking**
    *   Persistent tracking of administrative operations (`AdminAuditLogs` table) logging action details, system modules, timestamps, and IP addresses.
*   **🖼️ Secure & Optimized Image Processing Pipeline**
    *   Image resizing, metadata extraction, and automatic web-optimized compression using `System.Drawing.Common`.
    *   Dynamic thumbnail generation and file validation (mime-type checking, file size enforcement, and malicious filename parsing).
*   **💬 Communication Integrations**
    *   **WhatsApp Service**: Twilio WhatsApp Business API integration for sending OTP verification codes.
    *   **Email Service**: Rich HTML templated transactional emails with fallback local console development logs.
*   **⚡ Performance Monitoring & Instrumentation**
    *   Custom `IPerformanceMonitor` system measuring database, upload, and third-party API transaction times.
*   **🏥 High Availability & Health Checks**
    *   Integrated `/health` endpoints monitoring database connection status and application liveness.

---

## 🏗️ Architectural Overview

The application utilizes an Nginx reverse proxy routing traffic to the Kestrel-powered ASP.NET Core MVC framework, persisting state in SQL Server and leveraging external microservices.

```mermaid
graph TD
    Client[Client / Web Browser] -->|HTTPS Requests| Nginx[Nginx Reverse Proxy]
    Nginx -->|Proxy Pass| Kestrel[ASP.NET Core Kestrel - Port 5000]
    
    subgraph ASP.NET Core MVC Application
        Kestrel --> Controllers[Controllers Layer]
        Controllers --> Services[Business Services Layer]
        Services --> DataAccess[EF Core / ApplicationDbContext]
    end
    
    subgraph External Providers
        Services -->|Verification Codes| WhatsApp[Twilio WhatsApp API]
        Services -->|Dynamic Sync| Translate[Azure Translator / LibreTranslate]
        Services -->|SMTP Client| SMTP[Gmail SMTP Service]
    end
    
    subgraph Data & Storage
        DataAccess --> Database[(SQL Server Database)]
        Services -->|Image Files| Disk[Local wwwroot/images/gallery]
    end
```

---

## 📂 Folder Structure

```
├── Attributes/             # Custom action filters & authorization attributes
├── Configuration/          # App settings mapping classes
├── Controllers/            # MVC Controller files (Account, Admin, Admissions, etc.)
├── Data/                   # DbContext and EF Core migration models
│   └── Migrations/         # Database migration history files
├── Extensions/             # Startup extension registrations (Services, DI, cache settings)
├── Middleware/             # Request localization and custom pipeline handlers
├── Models/                 # Database entities (User, Application, AdmissionRequest, Logs)
├── Properties/             # IIS Express & profiles launch configuration settings
├── Resources/              # Localized .resx dictionary resources (SharedResource)
├── Services/               # Business logic, third-party wrappers, helper utilities
├── ViewModels/             # Strongly-typed data models for rendering Views
├── Views/                  # Razor templates (.cshtml files)
│   ├── Shared/             # Common layouts, popups, and partial templates
│   └── ...                 # Controller-specific template folders
├── wwwroot/                # Static files (CSS, JS, Fonts, Images)
├── deployment/             # Server deploy scripts (Nginx conf, systemd service, setup.sh)
├── Dockerfile              # Docker container recipe
└── docker-compose.yml      # Multi-container local orchestration configuration
```

---

## 🗄️ Database & Schema Design

The application utilizes **Entity Framework Core** with **SQL Server**. The core data models and relationships are defined below:

| Entity Name | Description | Key Relationships |
| :--- | :--- | :--- |
| `ApplicationUser` | Custom identity model extending `IdentityUser`. | 1-to-Many with `AdminPermission`, `AdminAuditLog` |
| `ApplicationForm` | Undergraduate / Postgraduate registration details. | Belongs to an `ApplicationUser` |
| `AdmissionRequest` | Detailed admission requests including packages. | Belongs to an `ApplicationUser` |
| `AdminPermission` | Granular permission settings for sub-admins. | Associated with a specific sub-admin |
| `AdminAuditLog` | Security logs for administrators. | Linked to the performing administrator |
| `ContactMessage` | Customer service queries. | None |
| `GalleryImage` | Metadata for uploaded gallery items. | None |
| `Testimonial` | Customer reviews shown on the landing page. | None |

### Admin Permissions Scheme
`AdminPermission` acts as a security junction mapping `AdminId`, `Module` (e.g., *Applications*, *Users*, *Gallery*, *Messages*), and `Action` (e.g., *Read*, *Write*, *Update*, *Delete*). A composite unique index `IX_AdminPermissions_AdminId_Module_Action` prevents duplicate rule assignments.

---

## ⚙️ Core Services & Integrations

### 1. Auto-Translation Service (`AutoTranslator`)
The translation middleware parses the requested locale and queries the cache before requesting translations from external hosts:
*   **Azure Translator API**: Integrated via `Ocp-Apim-Subscription-Key`.
*   **LibreTranslate**: Open-source alternative self-hosted configuration.
*   **Memory Caching**: Translated string results are stored locally for 14 days to reduce API requests.

### 2. High-Performance Image Upload (`ImageUploadService`)
Performs multiple tasks when files are submitted:
*   **Security Filters**: Check extension validity, MIME types, and file contents for script patterns.
*   **Image Compression**: Images exceeding 10MB (`CompressionThreshold`) are automatically resized to a max-width of `1920px` and compressed at `85%` quality using `System.Drawing.Common`.
*   **Thumbnail Generation**: Automatically saves a thumbnail (300px) in a separate folder for fast UI page load times.
*   **Cache Invalidation**: Invalidates the gallery view cache upon successful upload.

### 3. WhatsApp Messaging (`WhatsAppService`)
Used for sending verification codes and alerts. Built with a modular structure:
*   **Twilio API**: Formats target numbers to E.164 syntax and posts payloads.
*   **Local Debug Mode**: If credentials are not set, codes are output to the system console for local developer debugging.

---

## 🐳 Deployment Configurations

The project contains complete server configurations located in the `/deployment` folder:

*   **`setup-server.sh`**: Installs .NET 8 Runtime, Nginx web server, `libgdiplus` (necessary for Linux drawing rendering), and Let's Encrypt Certbot.
*   **`nginx.conf`**: Complete production proxy. Includes Gzip compression, HTTP to HTTPS automatic redirection, security headers (CSP, X-Frame-Options), rate-limiting (`10r/s`), and static assets cache policies.
*   **`studyinegypt.service`**: Linux `systemd` process setup defining automatic service recovery, execution paths, production environment configurations, and connection variables.
*   **`publish.sh`**: Automation script executing compilation, stopping existing services, creating timestamped file backups, deploying binaries, and starting the systemd daemon.

---

## 🚀 Getting Started & Local Development

### Prerequisites
*   [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
*   [SQL Server (LocalDB or Express)](https://www.microsoft.com/en-us/sql-server/sql-server-downloads)
*   [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Optional)

### Configure Local Database
Update your database connections inside `appsettings.json`:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.;Database=StudyInEgyptDB;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"
}
```

### Run Locally
Navigate to the root directory and start the application:
```bash
dotnet restore
dotnet run
```
The application will listen on `http://localhost:5000` (or the port defined in `Properties/launchSettings.json`).

### Run using Docker Compose
Deploy the application and SQL Server together in local containers:
```bash
docker-compose up --build -d
```

---

## 🛠️ Production Setup Guide

To deploy the application natively on an Ubuntu 24.04 VPS server:

1.  **Clone or Copy files**: Transfer the project source files to the server.
2.  **Execute Server Configuration Setup**:
    ```bash
    sudo bash deployment/setup-server.sh
    ```
    *(Opt to install SQL Server locally, or connect to a remote server).*
3.  **Update Domain Settings**: Replace `your-domain.com` inside `deployment/nginx.conf` and copy the configuration to `/etc/nginx/nginx.conf`.
4.  **Register SSL Certificates**:
    ```bash
    sudo certbot --nginx -d your-domain.com -d www.your-domain.com
    ```
5.  **Edit System Environment Variables**: Customize credentials, keys, and connection strings inside `/etc/systemd/system/studyinegypt.service`.
6.  **Run Deployment Publish Script**:
    ```bash
    sudo bash deployment/publish.sh
    ```
    This script will automatically compile, back up, deploy, and verify system status.
