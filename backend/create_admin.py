import asyncio
from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.user import User

async def create_admin_user():
    # Create tables
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Check if admin exists
        existing_user = db.query(User).filter(User.email == "admin@cortex.com").first()
        if existing_user:
            print("Admin user already exists!")
            print(f"Email: admin@cortex.com")
            return

        # Create admin user
        admin = User(
            email="admin@cortex.com",
            name="Admin User",
            hashed_password=get_password_hash("admin123"),
            is_active=True,
            is_superuser=True
        )

        db.add(admin)
        db.commit()
        db.refresh(admin)

        print("Admin user created successfully!")
        print(f"Email: admin@cortex.com")
        print(f"Password: admin123")
        print(f"ID: {admin.id}")

    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    asyncio.run(create_admin_user())
