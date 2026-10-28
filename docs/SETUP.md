# Hướng dẫn chạy Backend DeliverMS (Windows PowerShell)

## 1. Tạo database trong pgAdmin / psql
```sql
CREATE DATABASE deliver_ms;
```

## 2. Giải nén backend vào project
Giải nén zip, copy toàn bộ nội dung thư mục `server` vào `delivery-ms/server` (ghi đè file cũ).

## 3. Cài đặt
```powershell
cd E:\CAC CODE VSCODE\workspace\delivery-ms\server
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## 4. Tạo .env
```powershell
Copy-Item .env.example .env
notepad .env
```
Sửa `DATABASE_URL` (mật khẩu PostgreSQL) và `SECRET_KEY`.

Tạo SECRET_KEY:
```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

## 5. Migration + Seed
```powershell
alembic upgrade head
python seed.py
```

## 6. Chạy server
```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- Health: http://localhost:8000/health
- Swagger: http://localhost:8000/docs

## Tài khoản demo
| Role    | Email                     | Password     |
|---------|---------------------------|--------------|
| Admin   | admin@deliverms.local     | Admin@123456 |
| Staff   | staff@deliverms.local     | Staff@123456 |
| Shipper | shipper1@deliverms.local  | Shipper@123  |
