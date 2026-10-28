"""Seed demo data. Run: python seed.py (from server/ with .env configured)"""
import sys
from decimal import Decimal
from sqlalchemy import select
from app.config import get_settings
from app.core.security import hash_password
from app.database import SessionLocal
from app.models.customer import Customer
from app.models.order import Order, OrderPriority, OrderStatus
from app.models.order_tracking import OrderTracking
from app.models.shipper import Shipper, ShipperStatus
from app.models.user import User, UserRole

settings = get_settings()


def seed():
    db = SessionLocal()
    try:
        admin = db.execute(select(User).where(User.email == settings.seed_admin_email)).scalar_one_or_none()
        if not admin:
            admin = User(email=settings.seed_admin_email, hashed_password=hash_password(settings.seed_admin_password), full_name="Quản trị viên", phone="0900000001", role=UserRole.ADMIN, is_active=True)
            db.add(admin)
            db.flush()
            print(f"[OK] Created admin: {settings.seed_admin_email}")
        else:
            print(f"[SKIP] Admin exists")

        staff_email = "staff@deliverms.com"
        if not db.execute(select(User).where(User.email == staff_email)).scalar_one_or_none():
            db.add(User(email=staff_email, hashed_password=hash_password("Staff@123456"), full_name="Nhân viên Điều phối", phone="0900000002", role=UserRole.STAFF, is_active=True))
            db.flush()
            print(f"[OK] Created staff")
        else:
            print("[SKIP] Staff exists")

        shippers_data = [
            {"email": "shipper1@deliverms.com", "password": "Shipper@123", "full_name": "Nguyễn Văn A", "phone": "0911111111", "code": "SP001", "vehicle_type": "Xe máy", "vehicle_plate": "59A1-12345"},
            {"email": "shipper2@deliverms.com", "password": "Shipper@123", "full_name": "Trần Thị B", "phone": "0922222222", "code": "SP002", "vehicle_type": "Xe máy", "vehicle_plate": "59B2-67890"},
            {"email": "shipper3@deliverms.com", "password": "Shipper@123", "full_name": "Lê Văn C", "phone": "0933333333", "code": "SP003", "vehicle_type": "Ô tô", "vehicle_plate": "51C-99999"},
        ]
        shipper_objs = []
        for sd in shippers_data:
            u = db.execute(select(User).where(User.email == sd["email"])).scalar_one_or_none()
            if not u:
                u = User(email=sd["email"], hashed_password=hash_password(sd["password"]), full_name=sd["full_name"], phone=sd["phone"], role=UserRole.SHIPPER, is_active=True)
                db.add(u)
                db.flush()
                s = Shipper(user_id=u.id, code=sd["code"], vehicle_type=sd["vehicle_type"], vehicle_plate=sd["vehicle_plate"], status=ShipperStatus.AVAILABLE)
                db.add(s)
                db.flush()
                shipper_objs.append(s)
                print(f"[OK] Created shipper: {sd['code']}")
            else:
                s = db.execute(select(Shipper).where(Shipper.user_id == u.id)).scalar_one_or_none()
                if s:
                    shipper_objs.append(s)
                print(f"[SKIP] Shipper exists: {sd['email']}")

        customers_data = [
            {"name": "Công ty ABC", "phone": "0281234567", "email": "contact@abc.vn", "address": "123 Nguyễn Huệ, Quận 1", "district": "Quận 1", "city": "TP. Hồ Chí Minh"},
            {"name": "Chị Lan", "phone": "0901234567", "email": None, "address": "45 Lê Lợi, Quận 3", "district": "Quận 3", "city": "TP. Hồ Chí Minh"},
            {"name": "Anh Minh", "phone": "0912345678", "email": "minh@email.com", "address": "78 Võ Văn Tần, Quận 3", "district": "Quận 3", "city": "TP. Hồ Chí Minh"},
            {"name": "Shop Thời Trang XYZ", "phone": "0287654321", "email": "shop@xyz.vn", "address": "12 Trần Hưng Đạo, Quận 5", "district": "Quận 5", "city": "TP. Hồ Chí Minh"},
        ]
        customer_objs = []
        for cd in customers_data:
            existing = db.execute(select(Customer).where(Customer.phone == cd["phone"])).scalar_one_or_none()
            if not existing:
                c = Customer(**cd)
                db.add(c)
                db.flush()
                customer_objs.append(c)
                print(f"[OK] Created customer: {cd['name']}")
            else:
                customer_objs.append(existing)
                print(f"[SKIP] Customer exists: {cd['name']}")

        if not db.execute(select(Order).limit(1)).scalar_one_or_none() and customer_objs and admin:
            from datetime import datetime, timezone
            today = datetime.now(timezone.utc).strftime("%Y%m%d")
            samples = [
                {"order_code": f"DMS-{today}-00001", "customer": customer_objs[0], "status": OrderStatus.PENDING, "priority": OrderPriority.NORMAL, "pickup": "Kho trung tâm, Quận 7", "delivery": customer_objs[0].address, "cod": Decimal("1500000"), "fee": Decimal("35000"), "desc": "Hàng điện tử - 2 thùng"},
                {"order_code": f"DMS-{today}-00002", "customer": customer_objs[1], "status": OrderStatus.CONFIRMED, "priority": OrderPriority.HIGH, "pickup": "Kho trung tâm, Quận 7", "delivery": customer_objs[1].address, "cod": Decimal("250000"), "fee": Decimal("25000"), "desc": "Quần áo"},
                {"order_code": f"DMS-{today}-00003", "customer": customer_objs[2], "status": OrderStatus.ASSIGNED, "priority": OrderPriority.NORMAL, "pickup": "Kho trung tâm, Quận 7", "delivery": customer_objs[2].address, "cod": Decimal("0"), "fee": Decimal("30000"), "desc": "Tài liệu", "shipper": shipper_objs[0] if shipper_objs else None},
            ]
            for s in samples:
                o = Order(order_code=s["order_code"], customer_id=s["customer"].id, shipper_id=s.get("shipper").id if s.get("shipper") else None, created_by=admin.id, pickup_address=s["pickup"], delivery_address=s["delivery"], package_description=s["desc"], cod_amount=s["cod"], shipping_fee=s["fee"], status=s["status"], priority=s["priority"])
                db.add(o)
                db.flush()
                db.add(OrderTracking(order_id=o.id, status=s["status"].value, note="Seed data", created_by=admin.id))
                print(f"[OK] Created order: {s['order_code']}")

        db.commit()
        print("\n=== Seed completed ===")
        print(f"Admin: {settings.seed_admin_email} / {settings.seed_admin_password}")
        print("Staff: staff@deliverms.com / Staff@123456")
        print("Shipper: shipper1@deliverms.com / Shipper@123")
    except Exception as e:
        db.rollback()
        print(f"[ERROR] {e}", file=sys.stderr)
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
