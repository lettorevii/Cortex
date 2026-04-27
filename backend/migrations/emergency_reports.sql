-- Emergency Calls Table
CREATE TABLE IF NOT EXISTS emergency_calls (
    id SERIAL PRIMARY KEY,
    motor_id VARCHAR(255) NOT NULL,
    motor_name VARCHAR(255) NOT NULL,
    anomaly_data JSONB NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

-- Reports Table
CREATE TABLE IF NOT EXISTS reports (
    id SERIAL PRIMARY KEY,
    emergency_call_id INTEGER NOT NULL REFERENCES emergency_calls(id) ON DELETE CASCADE,
    ai_diagnosis TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_emergency_calls_status ON emergency_calls(status);
CREATE INDEX IF NOT EXISTS idx_emergency_calls_created_at ON emergency_calls(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_emergency_call_id ON reports(emergency_call_id);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
