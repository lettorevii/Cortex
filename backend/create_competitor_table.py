"""
Script to create competitor_analyses table
Run this script to add the new table to the database
"""
import sys
from pathlib import Path

# Add parent directory to path
sys.path.append(str(Path(__file__).parent.parent))

from app.core.database import engine, Base
from app.models.competitor_analysis import CompetitorAnalysis

def create_tables():
    """Create all tables in the database"""
    print("Creating competitor_analyses table...")
    Base.metadata.create_all(bind=engine)
    print("Table created successfully!")

if __name__ == "__main__":
    create_tables()
