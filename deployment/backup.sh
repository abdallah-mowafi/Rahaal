#!/bin/bash

# ========================================
# سكريبت النسخ الاحتياطي
# ========================================

set -e

# المتغيرات
BACKUP_ROOT="/var/backups/studyinegypt"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="$BACKUP_ROOT/$TIMESTAMP"
APP_DIR="/var/www/studyinegypt"

# قاعدة البيانات
DB_NAME="StudyInEgyptDB"
DB_USER="sa"
DB_PASSWORD="YourStrong!Password123"

# الألوان
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}Starting backup...${NC}"

# إنشاء مجلد النسخ الاحتياطي
mkdir -p "$BACKUP_DIR"

# 1. نسخ ملفات التطبيق
echo -e "${YELLOW}[1/3] Backing up application files...${NC}"
if [ -d "$APP_DIR" ]; then
    tar -czf "$BACKUP_DIR/application.tar.gz" -C "$APP_DIR" .
    echo -e "${GREEN}✓ Application files backed up${NC}"
else
    echo "Application directory not found"
fi

# 2. نسخ wwwroot (الصور والملفات المرفوعة)
echo -e "${YELLOW}[2/3] Backing up uploads and images...${NC}"
if [ -d "$APP_DIR/wwwroot" ]; then
    tar -czf "$BACKUP_DIR/wwwroot.tar.gz" -C "$APP_DIR" wwwroot
    echo -e "${GREEN}✓ WWWRoot backed up${NC}"
fi

# 3. نسخ قاعدة البيانات
echo -e "${YELLOW}[3/3] Backing up database...${NC}"
if command -v sqlcmd &> /dev/null; then
    /opt/mssql-tools/bin/sqlcmd -S localhost -U $DB_USER -P $DB_PASSWORD \
        -Q "BACKUP DATABASE [$DB_NAME] TO DISK = N'$BACKUP_DIR/database.bak' WITH FORMAT, INIT, SKIP, NOREWIND, NOUNLOAD, STATS = 10"
    echo -e "${GREEN}✓ Database backed up${NC}"
else
    echo "SQL Server tools not found, skipping database backup"
fi

# إنشاء ملف معلومات النسخة
cat > "$BACKUP_DIR/info.txt" << EOF
Backup Created: $(date)
Server: $(hostname)
Application: Study In Egypt
Database: $DB_NAME
EOF

# حذف النسخ القديمة (الاحتفاظ بآخر 7 نسخ)
echo -e "${YELLOW}Cleaning old backups (keeping last 7)...${NC}"
cd "$BACKUP_ROOT"
ls -t | tail -n +8 | xargs -r rm -rf

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Backup completed successfully!${NC}"
echo -e "${GREEN}========================================${NC}"
echo "Backup location: $BACKUP_DIR"
echo ""
du -sh "$BACKUP_DIR"
echo ""
