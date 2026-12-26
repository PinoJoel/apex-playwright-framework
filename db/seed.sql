-- Deterministic SQL Seed Data for Oracle APEX E2E Tests
INSERT INTO apex_users (username, password, role) VALUES
  ('QA_AUTOMATION', 'ApexDemo2026!', 'QA_SDET'),
  ('CREDIT_ANALYST', 'Analyst2026!', 'ANALYST');

INSERT INTO credit_clients (client_code, full_name, segment) VALUES
  ('CL-1001', 'Maria Fernandez', 'RETAIL'),
  ('CL-1002', 'Carlos Gomez', 'PYME'),
  ('CL-1003', 'Lucia Martinez', 'CORPORATE'),
  ('CL-1004', 'Diego Alvarez', 'RETAIL');

INSERT INTO credit_applications (app_code, client_code, client_name, amount, term_months, status, created_at) VALUES
  ('CR-2026-001', 'CL-1001', 'Maria Fernandez', 150000, 12, 'APPROVED', '2026-01-10'),
  ('CR-2026-002', 'CL-1002', 'Carlos Gomez', 450000, 24, 'PENDING', '2026-01-14'),
  ('CR-2026-003', 'CL-1003', 'Lucia Martinez', 980000, 36, 'APPROVED', '2026-01-18'),
  ('CR-2026-004', 'CL-1004', 'Diego Alvarez', 75000, 6, 'REJECTED', '2026-01-20');
