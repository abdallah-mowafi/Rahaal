#!/bin/bash

# ========================================
# سكريبت نشر تطبيق Study In Egypt
# ========================================

set -e  # Exit on error

# الألوان للمخرجات
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN} Study In Egypt - Deployment Script${NC}"
echo -e "${GREEN}========================================${NC}"

# المتغيرات
APP_NAME="studyinegypt"
PUBLISH_DIR="/var/www/studyinegypt"
BUILD_CONFIG="Release"
RUNTIME="linux-x64"

# التحقق من الصلاحيات
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Error: This script must be run as root (use sudo)${NC}"
    exit 1
fi

# 1. إيقاف الخدمة إذا كانت تعمل
echo -e "${YELLOW}[1/6] Stopping application service...${NC}"
if systemctl is-active --quiet $APP_NAME.service; then
    systemctl stop $APP_NAME.service
    echo -e "${GREEN}✓ Service stopped${NC}"
else
    echo -e "${YELLOW}Service is not running${NC}"
fi

# 2. النسخ الاحتياطي
echo -e "${YELLOW}[2/6] Creating backup...${NC}"
if [ -d "$PUBLISH_DIR" ]; then
    BACKUP_DIR="/var/backups/studyinegypt/$(date +%Y%m%d_%H%M%S)"
    mkdir -p "$BACKUP_DIR"
    cp -r "$PUBLISH_DIR" "$BACKUP_DIR/"
    echo -e "${GREEN}✓ Backup created at $BACKUP_DIR${NC}"
else
    echo -e "${YELLOW}No existing deployment to backup${NC}"
fi

# 3. بناء التطبيق
echo -e "${YELLOW}[3/6] Building application...${NC}"
dotnet publish -c $BUILD_CONFIG -r $RUNTIME --self-contained false -o ./publish
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Build successful${NC}"
else
    echo -e "${RED}✗ Build failed${NC}"
    exit 1
fi

# 4. نسخ الملفات
echo -e "${YELLOW}[4/6] Deploying files...${NC}"
mkdir -p "$PUBLISH_DIR"
rm -rf "$PUBLISH_DIR"/*
cp -r ./publish/* "$PUBLISH_DIR/"

# تعيين الصلاحيات
chown -R www-data:www-data "$PUBLISH_DIR"
chmod -R 755 "$PUBLISH_DIR"
echo -e "${GREEN}✓ Files deployed${NC}"

# 5. نسخ ملف الخدمة
echo -e "${YELLOW}[5/6] Installing systemd service...${NC}"
cp ./deployment/studyinegypt.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable $APP_NAME.service
echo -e "${GREEN}✓ Service installed${NC}"

# 6. بدء الخدمة
echo -e "${YELLOW}[6/6] Starting application...${NC}"
systemctl start $APP_NAME.service

# الانتظار قليلاً للتحقق من بدء التشغيل
sleep 3

if systemctl is-active --quiet $APP_NAME.service; then
    echo -e "${GREEN}✓ Application started successfully${NC}"
    systemctl status $APP_NAME.service --no-pager
else
    echo -e "${RED}✗ Failed to start application${NC}"
    journalctl -u $APP_NAME.service -n 50 --no-pager
    exit 1
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN} Deployment completed successfully!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "Application is running on http://localhost:5000"
echo ""
echo "Useful commands:"
echo "  - Check status: systemctl status $APP_NAME"
echo "  - View logs: journalctl -u $APP_NAME -f"
echo "  - Restart: systemctl restart $APP_NAME"
echo ""
