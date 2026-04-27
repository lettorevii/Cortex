"""Add competitor analysis table

Revision ID: add_competitor_analysis
Revises:
Create Date: 2026-04-26

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSON

# revision identifiers, used by Alembic.
revision = 'add_competitor_analysis'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'competitor_analyses',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('business_category', sa.String(), nullable=False),
        sa.Column('instagram_followers', sa.String(), nullable=False),
        sa.Column('ad_budget', sa.String(), nullable=False),
        sa.Column('target_audience', sa.String(), nullable=True),
        sa.Column('business_goals', sa.Text(), nullable=True),
        sa.Column('content_type', sa.String(), nullable=True),
        sa.Column('posting_frequency', sa.String(), nullable=True),
        sa.Column('competitor_input_method', sa.String(), nullable=False),
        sa.Column('competitors', JSON, nullable=True),
        sa.Column('analysis_status', sa.String(), nullable=True),
        sa.Column('analysis_results', JSON, nullable=True),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.Column('updated_at', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
    )
    op.create_index(op.f('ix_competitor_analyses_id'), 'competitor_analyses', ['id'], unique=False)


def downgrade():
    op.drop_index(op.f('ix_competitor_analyses_id'), table_name='competitor_analyses')
    op.drop_table('competitor_analyses')
