#!/bin/bash

# ========================================
# سكريبت إعداد سيرفر Ubuntu للتطبيق
# ========================================

set -e

# الألوان
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE} Study In Egypt - Server Setup${NC}"
echo -e "${BLUE}========================================${NC}"

# التحقق من الصلاحيات
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Error: This script must be run as root (use sudo)${NC}"
    exit 1
fi

# تحديث النظام
echo -e "${YELLOW}[1/7] Updating system packages...${NC}"
apt update && apt upgrade -y
echo -e "${GREEN}✓ System updated${NC}"

# تثبيت .NET 8 Runtime
echo -e "${YELLOW}[2/7] Installing .NET 8 Runtime...${NC}"
wget https://packages.microsoft.com/config/ubuntu/24.04/packages-microsoft-prod.deb -O packages-microsoft-prod.deb
dpkg -i packages-microsoft-prod.deb
rm packages-microsoft-prod.deb
apt update
apt install -y aspnetcore-runtime-8.0
echo -e "${GREEN}✓ .NET 8 Runtime installed${NC}"

# تثبيت SQL Server (اختياري)
echo -e "${YELLOW}[3/7] Installing SQL Server 2022...${NC}"
read -p "Do you want to install SQL Server? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    # Add Microsoft package repository
    curl https://packages.microsoft.com/keys/microsoft.asc | apt-key add -
    add-apt-repository "$(wget -qO- https://packages.microsoft.com/config/ubuntu/22.04/mssql-server-2022.list)"
    
    apt update
    apt install -y mssql-server
    
    # Configure SQL Server
    echo -e "${YELLOW}Configuring SQL Server...${NC}"
    /opt/mssql/bin/mssql-conf setup
    
    # Install SQL Server tools
    curl https://packages.microsoft.com/config/ubuntu/22.04/prod.list | tee /etc/apt/sources.list.d/mssql-release.list
    apt update
    ACCEPT_EULA=Y apt install -y mssql-tools unixodbc-dev
    
    # Add tools to PATH
    echo 'export PATH="$PATH:/opt/mssql-tools/bin"' >> ~/.bashrc
    source ~/.bashrc
    
    systemctl enable mssql-server
    systemctl start mssql-server
    echo -e "${GREEN}✓ SQL Server installed${NC}"
else
    echo -e "${YELLOW}Skipping SQL Server installation${NC}"
fi

# تثبيت Nginx
echo -e "${YELLOW}[4/7] Installing Nginx...${NC}"
apt install -y nginx
systemctl enable nginx
systemctl start nginx
echo -e "${GREEN}✓ Nginx installed${NC}"

# تثبيت مكتبات GDI+ للصور
echo -e "${YELLOW}[5/7] Installing GDI+ libraries...${NC}"
apt install -y libgdiplus libc6-dev
echo -e "${GREEN}✓ GDI+ libraries installed${NC}"

# إنشاء المجلدات المطلوبة
echo -e "${YELLOW}[6/7] Creating application directories...${NC}"
mkdir -p /var/www/studyinegypt
mkdir -p /var/backups/studyinegypt
mkdir -p /etc/nginx/ssl
chown -R www-data:www-data /var/www/studyinegypt
echo -e "${GREEN}✓ Directories created${NC}"

# تثبيت Certbot لـ SSL
echo -e "${YELLOW}[7/7] Installing Certbot for SSL...${NC}"
apt install -y certbot python3-certbot-nginx
echo -e "${GREEN}✓ Certbot installed${NC}"

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN} Server setup completed!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "Next steps:"
echo "1. Configure your domain DNS to point to this server"
echo "2. Update deployment/nginx.conf with your domain name"
echo "3. Run: certbot --nginx -d your-domain.com"
echo "4. Copy your application files to this server"
echo "5. Run: sudo bash deployment/publish.sh"
echo ""
echo "Installed versions:"
dotnet --version
nginx -v
if command -v sqlcmd &> /dev/null; then
    echo "SQL Server: Installed"
fi
echo ""
