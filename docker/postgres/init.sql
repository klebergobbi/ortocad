-- Initialize OrtoCAD PostgreSQL Database

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create default admin user (will be replaced by the application)
-- This is just for initial development setup