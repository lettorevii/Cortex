"""
Add content_hash column to cv_analyses table
"""
from app.core.database import engine, Base
from sqlalchemy import text
import hashlib

def add_content_hash_column():
    """Add content_hash column if it doesn't exist"""
    with engine.connect() as conn:
        # Check if column exists
        result = conn.execute(text("""
            SELECT column_name FROM information_schema.columns
            WHERE table_name = 'cv_analyses' AND column_name = 'content_hash'
        """))

        if not result.fetchone():
            # Add column
            conn.execute(text("""
                ALTER TABLE cv_analyses
                ADD COLUMN content_hash VARCHAR(64);
            """))

            # Create index
            conn.execute(text("""
                CREATE INDEX ix_cv_analyses_content_hash ON cv_analyses(content_hash);
            """))

            # Generate hashes for existing records
            result = conn.execute(text("SELECT id, raw_text FROM cv_analyses WHERE raw_text IS NOT NULL"))
            existing_records = result.fetchall()

            for record_id, raw_text in existing_records:
                if raw_text:
                    content_hash = hashlib.sha256(raw_text.encode('utf-8')).hexdigest()
                    conn.execute(text("""
                        UPDATE cv_analyses
                        SET content_hash = :hash
                        WHERE id = :id
                    """), {"hash": content_hash, "id": record_id})

            conn.commit()
            print("OK: content_hash column added successfully")
        else:
            print("OK: content_hash column already exists")

if __name__ == "__main__":
    add_content_hash_column()