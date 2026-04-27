"""Add AI interview table

Revision ID: add_ai_interview_001
Revises:
Create Date: 2024-01-20 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = 'add_ai_interview_001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    # Create ai_interviews table
    op.create_table(
        'ai_interviews',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('cv_analysis_id', sa.Integer(), nullable=False),
        sa.Column('status', sa.String(), nullable=True),
        sa.Column('started_at', sa.DateTime(), nullable=True),
        sa.Column('ended_at', sa.DateTime(), nullable=True),
        sa.Column('conversation_history', postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column('interview_summary', sa.Text(), nullable=True),
        sa.Column('evaluation_notes', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.Column('updated_at', sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(['cv_analysis_id'], ['cv_analyses.id'], ),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_ai_interviews_id'), 'ai_interviews', ['id'], unique=False)


def downgrade():
    op.drop_index(op.f('ix_ai_interviews_id'), table_name='ai_interviews')
    op.drop_table('ai_interviews')
