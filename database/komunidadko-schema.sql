SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE tenants (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  code VARCHAR(255) NOT NULL,
  address TEXT NULL,
  city_province VARCHAR(255) NULL,
  hero_image_path VARCHAR(255) NULL,
  timezone VARCHAR(255) NOT NULL DEFAULT 'Asia/Manila',
  status ENUM('active','suspended','onboarding') NOT NULL DEFAULT 'onboarding',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  deleted_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY tenants_slug_unique (slug),
  UNIQUE KEY tenants_code_unique (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE hoa_modules (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  module_key VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  category ENUM('core','governance','finance','security','facilities','sanitation') NOT NULL,
  description TEXT NULL,
  is_core BOOLEAN NOT NULL DEFAULT 0,
  depends_on TEXT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY hoa_modules_key_unique (module_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE tenant_modules (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  module_key VARCHAR(255) NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT 1,
  config_json TEXT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY tenant_modules_tenant_module_unique (tenant_id,module_key),
  KEY tenant_modules_module_key_index (module_key),
  CONSTRAINT tenant_modules_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT tenant_modules_module_fk FOREIGN KEY (module_key) REFERENCES hoa_modules(module_key) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  email_verified_at TIMESTAMP NULL,
  phone VARCHAR(255) NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('super_admin','hoa_admin','bod','guard','homeowner','tenant') NOT NULL,
  status ENUM('active','inactive','suspended') NOT NULL DEFAULT 'active',
  remember_token VARCHAR(100) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  deleted_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY users_email_unique (email),
  KEY users_tenant_index (tenant_id),
  CONSTRAINT users_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE personal_access_tokens (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tokenable_type VARCHAR(255) NOT NULL,
  tokenable_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  token VARCHAR(64) NOT NULL,
  abilities TEXT NULL,
  last_used_at TIMESTAMP NULL,
  expires_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY personal_access_tokens_token_unique (token),
  KEY personal_access_tokens_tokenable_index (tokenable_type,tokenable_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE email_verifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  email VARCHAR(255) NOT NULL,
  otp_code_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  verified_at TIMESTAMP NULL,
  attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY email_verifications_user_index (user_id),
  CONSTRAINT email_verifications_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE password_reset_tokens (
  email VARCHAR(255) NOT NULL,
  token VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NULL,
  PRIMARY KEY (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE notifications (
  id CHAR(36) NOT NULL,
  type VARCHAR(255) NOT NULL,
  notifiable_type VARCHAR(255) NOT NULL,
  notifiable_id BIGINT UNSIGNED NOT NULL,
  data TEXT NOT NULL,
  read_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY notifications_notifiable_index (notifiable_type,notifiable_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE user_device_tokens (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  fcm_token VARCHAR(250) NOT NULL,
  platform ENUM('web','android','ios','java_terminal') NOT NULL,
  last_active_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY user_device_tokens_fcm_unique (fcm_token),
  KEY user_device_tokens_tenant_index (tenant_id),
  KEY user_device_tokens_user_index (user_id),
  CONSTRAINT user_device_tokens_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE SET NULL,
  CONSTRAINT user_device_tokens_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE homeowner_profiles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  public_code VARCHAR(255) NOT NULL,
  occupancy_type ENUM('owner_occupant','non_resident_owner','tenant','caretaker') NOT NULL,
  emergency_contact_name VARCHAR(255) NULL,
  emergency_contact_phone VARCHAR(255) NULL,
  is_verified BOOLEAN NOT NULL DEFAULT 0,
  verified_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY homeowner_profiles_tenant_code_unique (tenant_id,public_code),
  UNIQUE KEY homeowner_profiles_tenant_user_unique (tenant_id,user_id),
  CONSTRAINT homeowner_profiles_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT homeowner_profiles_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE audit_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  actor_user_id BIGINT UNSIGNED NULL,
  action VARCHAR(255) NOT NULL,
  target_type VARCHAR(255) NOT NULL,
  target_id BIGINT UNSIGNED NULL,
  meta_json TEXT NULL,
  ip_address VARCHAR(45) NULL,
  created_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY audit_logs_tenant_index (tenant_id),
  KEY audit_logs_actor_index (actor_user_id),
  CONSTRAINT audit_logs_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT audit_logs_actor_fk FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE properties (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  phase VARCHAR(255) NULL,
  block VARCHAR(255) NOT NULL,
  lot VARCHAR(255) NOT NULL,
  street VARCHAR(255) NULL,
  property_type ENUM('house_and_lot','vacant_lot','townhouse','condo_unit','commercial') NOT NULL,
  area_sqm DECIMAL(10,2) NULL,
  is_vacant_lot BOOLEAN NOT NULL DEFAULT 0,
  vacant_lot_status ENUM('clean','needs_clearing','billed_for_clearing','na') NOT NULL DEFAULT 'na',
  market_status ENUM('not_listed','for_sale','for_rent','occupied','reserved') NOT NULL DEFAULT 'not_listed',
  listing_price DECIMAL(12,2) NULL,
  listing_details TEXT NULL,
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  deleted_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY properties_tenant_location_unique (tenant_id,phase,block,lot),
  CONSTRAINT properties_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE property_ownerships (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  property_id BIGINT UNSIGNED NOT NULL,
  owner_user_id BIGINT UNSIGNED NOT NULL,
  batch_reference VARCHAR(255) NULL,
  is_primary BOOLEAN NOT NULL DEFAULT 1,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY property_ownerships_tenant_index (tenant_id),
  KEY property_ownerships_property_index (property_id),
  KEY property_ownerships_owner_index (owner_user_id),
  CONSTRAINT property_ownerships_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT property_ownerships_property_fk FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  CONSTRAINT property_ownerships_owner_fk FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE census_records (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  property_id BIGINT UNSIGNED NOT NULL,
  submitted_by_user_id BIGINT UNSIGNED NOT NULL,
  census_year YEAR NOT NULL,
  occupant_count INT UNSIGNED NOT NULL,
  household_members_json TEXT NOT NULL,
  vehicles_json TEXT NULL,
  pets_json TEXT NULL,
  status ENUM('draft','submitted','verified') NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY census_records_tenant_index (tenant_id),
  KEY census_records_property_index (property_id),
  KEY census_records_submitter_index (submitted_by_user_id),
  CONSTRAINT census_records_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT census_records_property_fk FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  CONSTRAINT census_records_submitter_fk FOREIGN KEY (submitted_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE billing_invoices (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  property_id BIGINT UNSIGNED NOT NULL,
  homeowner_profile_id BIGINT UNSIGNED NOT NULL,
  invoice_no VARCHAR(255) NOT NULL,
  billing_type ENUM('hoa_dues','water_bill','facility_fee','vacant_lot_fee','construction_bond','other') NOT NULL,
  billing_period VARCHAR(255) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  penalty_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  due_date DATE NOT NULL,
  status ENUM('unpaid','partial','paid','overdue','waived') NOT NULL DEFAULT 'unpaid',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY billing_invoices_invoice_no_unique (invoice_no),
  KEY billing_invoices_tenant_index (tenant_id),
  KEY billing_invoices_property_index (property_id),
  KEY billing_invoices_profile_index (homeowner_profile_id),
  CONSTRAINT billing_invoices_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT billing_invoices_property_fk FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  CONSTRAINT billing_invoices_profile_fk FOREIGN KEY (homeowner_profile_id) REFERENCES homeowner_profiles(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE payments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  invoice_id BIGINT UNSIGNED NOT NULL,
  recorded_by_user_id BIGINT UNSIGNED NULL,
  amount_paid DECIMAL(12,2) NOT NULL,
  payment_method ENUM('cash','bank_transfer','gcash','maya','check') NOT NULL,
  reference_no VARCHAR(255) NULL,
  paid_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY payments_tenant_index (tenant_id),
  KEY payments_invoice_index (invoice_id),
  KEY payments_recorded_by_index (recorded_by_user_id),
  CONSTRAINT payments_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT payments_invoice_fk FOREIGN KEY (invoice_id) REFERENCES billing_invoices(id) ON DELETE CASCADE,
  CONSTRAINT payments_recorded_by_fk FOREIGN KEY (recorded_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE water_meter_readings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  property_id BIGINT UNSIGNED NOT NULL,
  invoice_id BIGINT UNSIGNED NULL,
  billing_period VARCHAR(255) NOT NULL,
  previous_reading DECIMAL(10,2) NOT NULL,
  current_reading DECIMAL(10,2) NOT NULL,
  consumption DECIMAL(10,2) NOT NULL,
  computed_amount DECIMAL(12,2) NOT NULL,
  read_by_user_id BIGINT UNSIGNED NOT NULL,
  read_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY water_meter_tenant_index (tenant_id),
  KEY water_meter_property_index (property_id),
  KEY water_meter_invoice_index (invoice_id),
  KEY water_meter_reader_index (read_by_user_id),
  CONSTRAINT water_meter_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT water_meter_property_fk FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  CONSTRAINT water_meter_invoice_fk FOREIGN KEY (invoice_id) REFERENCES billing_invoices(id) ON DELETE SET NULL,
  CONSTRAINT water_meter_reader_fk FOREIGN KEY (read_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE financial_entries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  entry_type ENUM('income','expense') NOT NULL,
  category VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  reference_no VARCHAR(255) NULL,
  receipt_path VARCHAR(255) NULL,
  recorded_by_user_id BIGINT UNSIGNED NOT NULL,
  occurred_on DATE NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY financial_entries_tenant_index (tenant_id),
  KEY financial_entries_recorder_index (recorded_by_user_id),
  CONSTRAINT financial_entries_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT financial_entries_recorder_fk FOREIGN KEY (recorded_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE guard_shifts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  guard_user_id BIGINT UNSIGNED NOT NULL,
  gate_post VARCHAR(255) NOT NULL,
  started_at TIMESTAMP NOT NULL,
  ended_at TIMESTAMP NULL,
  status ENUM('on_duty','completed') NOT NULL DEFAULT 'on_duty',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY guard_shifts_tenant_index (tenant_id),
  KEY guard_shifts_guard_index (guard_user_id),
  CONSTRAINT guard_shifts_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT guard_shifts_guard_fk FOREIGN KEY (guard_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE registered_vehicles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  property_id BIGINT UNSIGNED NULL,
  owner_user_id BIGINT UNSIGNED NOT NULL,
  plate_no VARCHAR(255) NOT NULL,
  vehicle_category ENUM('resident_private','student_service','commercial','motorcycle') NOT NULL,
  sticker_no VARCHAR(255) NULL,
  driver_name VARCHAR(255) NULL,
  driver_license_no VARCHAR(255) NULL,
  schedule_notes TEXT NULL,
  status ENUM('active','expired','revoked') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY registered_vehicles_tenant_plate_unique (tenant_id,plate_no),
  KEY registered_vehicles_property_index (property_id),
  KEY registered_vehicles_owner_index (owner_user_id),
  CONSTRAINT registered_vehicles_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT registered_vehicles_property_fk FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL,
  CONSTRAINT registered_vehicles_owner_fk FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE gate_passes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  property_id BIGINT UNSIGNED NOT NULL,
  homeowner_user_id BIGINT UNSIGNED NOT NULL,
  verified_by_guard_id BIGINT UNSIGNED NULL,
  pass_type ENUM('visitor','delivery','student_service','helper_caretaker','contractor') NOT NULL,
  approval_flow ENUM('homeowner_preapproved','guard_requested') NOT NULL,
  visitor_name VARCHAR(255) NOT NULL,
  plate_no VARCHAR(255) NULL,
  qr_token VARCHAR(255) NOT NULL,
  status ENUM('pending_owner','approved','rejected','checked_in','checked_out','expired') NOT NULL DEFAULT 'pending_owner',
  valid_from TIMESTAMP NOT NULL,
  valid_until TIMESTAMP NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY gate_passes_qr_token_unique (qr_token),
  KEY gate_passes_tenant_index (tenant_id),
  KEY gate_passes_property_index (property_id),
  KEY gate_passes_homeowner_index (homeowner_user_id),
  KEY gate_passes_guard_index (verified_by_guard_id),
  CONSTRAINT gate_passes_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT gate_passes_property_fk FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  CONSTRAINT gate_passes_homeowner_fk FOREIGN KEY (homeowner_user_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT gate_passes_guard_fk FOREIGN KEY (verified_by_guard_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE plate_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  plate_no VARCHAR(255) NOT NULL,
  direction ENUM('in','out') NOT NULL,
  capture_source ENUM('anpr_camera','manual_guard') NOT NULL,
  gate_name VARCHAR(255) NOT NULL,
  snapshot_path VARCHAR(255) NULL,
  logged_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY plate_logs_tenant_index (tenant_id),
  KEY plate_logs_plate_index (plate_no),
  CONSTRAINT plate_logs_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE guard_incidents (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  reporter_user_id BIGINT UNSIGNED NOT NULL,
  assigned_guard_id BIGINT UNSIGNED NULL,
  category ENUM('security_threat','noise','suspicious_person','traffic_obstruction','emergency','other') NOT NULL,
  description TEXT NOT NULL,
  firebase_thread_id VARCHAR(255) NULL,
  status ENUM('open','responding','resolved','flagged_bogus') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY guard_incidents_tenant_index (tenant_id),
  KEY guard_incidents_reporter_index (reporter_user_id),
  KEY guard_incidents_guard_index (assigned_guard_id),
  CONSTRAINT guard_incidents_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT guard_incidents_reporter_fk FOREIGN KEY (reporter_user_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT guard_incidents_guard_fk FOREIGN KEY (assigned_guard_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE bogus_report_strikes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  incident_id BIGINT UNSIGNED NOT NULL,
  issued_by_user_id BIGINT UNSIGNED NOT NULL,
  strike_number TINYINT UNSIGNED NOT NULL,
  penalty_action ENUM('warning','cooldown_24h','suspended_7d','revoked_access') NOT NULL,
  restricted_until TIMESTAMP NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY bogus_report_strikes_tenant_index (tenant_id),
  KEY bogus_report_strikes_user_index (user_id),
  KEY bogus_report_strikes_incident_index (incident_id),
  KEY bogus_report_strikes_issuer_index (issued_by_user_id),
  CONSTRAINT bogus_report_strikes_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT bogus_report_strikes_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT bogus_report_strikes_incident_fk FOREIGN KEY (incident_id) REFERENCES guard_incidents(id) ON DELETE CASCADE,
  CONSTRAINT bogus_report_strikes_issuer_fk FOREIGN KEY (issued_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE facilities (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT NULL,
  capacity INT UNSIGNED NULL,
  inclusions_json TEXT NULL,
  rules_text TEXT NULL,
  rate_resident DECIMAL(10,2) NOT NULL DEFAULT 0,
  rate_non_resident DECIMAL(10,2) NOT NULL DEFAULT 0,
  deposit_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status ENUM('available','under_maintenance','unavailable') NOT NULL DEFAULT 'available',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY facilities_tenant_index (tenant_id),
  CONSTRAINT facilities_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE facility_bookings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  facility_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  event_title VARCHAR(255) NOT NULL,
  is_fiesta_or_hoa_event BOOLEAN NOT NULL DEFAULT 0,
  start_at TIMESTAMP NOT NULL,
  end_at TIMESTAMP NOT NULL,
  total_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
  status ENUM('pending','approved','rejected','cancelled','completed') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY facility_bookings_tenant_index (tenant_id),
  KEY facility_bookings_facility_index (facility_id),
  KEY facility_bookings_user_index (user_id),
  CONSTRAINT facility_bookings_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT facility_bookings_facility_fk FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
  CONSTRAINT facility_bookings_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE community_reports (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  property_id BIGINT UNSIGNED NULL,
  reporter_user_id BIGINT UNSIGNED NOT NULL,
  category ENUM('busted_streetlight','leaking_water_line','damaged_road','stray_animal_lost_found','tree_pruning','other') NOT NULL,
  location_details VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  photo_path VARCHAR(255) NULL,
  status ENUM('submitted','in_review','converted_to_work_order','resolved','dismissed') NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY community_reports_tenant_index (tenant_id),
  KEY community_reports_property_index (property_id),
  KEY community_reports_reporter_index (reporter_user_id),
  CONSTRAINT community_reports_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT community_reports_property_fk FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL,
  CONSTRAINT community_reports_reporter_fk FOREIGN KEY (reporter_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE maintenance_work_orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  facility_id BIGINT UNSIGNED NULL,
  property_id BIGINT UNSIGNED NULL,
  community_report_id BIGINT UNSIGNED NULL,
  maintenance_type ENUM('corrective','preventive') NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  assigned_contractor VARCHAR(255) NULL,
  estimated_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
  actual_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
  status ENUM('scheduled','in_progress','completed','cancelled') NOT NULL DEFAULT 'scheduled',
  scheduled_for TIMESTAMP NULL,
  completed_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY maintenance_work_orders_tenant_index (tenant_id),
  KEY maintenance_work_orders_facility_index (facility_id),
  KEY maintenance_work_orders_property_index (property_id),
  KEY maintenance_work_orders_report_index (community_report_id),
  CONSTRAINT maintenance_work_orders_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT maintenance_work_orders_facility_fk FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE SET NULL,
  CONSTRAINT maintenance_work_orders_property_fk FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL,
  CONSTRAINT maintenance_work_orders_report_fk FOREIGN KEY (community_report_id) REFERENCES community_reports(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE construction_permits (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  property_id BIGINT UNSIGNED NOT NULL,
  applicant_user_id BIGINT UNSIGNED NOT NULL,
  contractor_name VARCHAR(255) NOT NULL,
  work_scope TEXT NOT NULL,
  bond_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  status ENUM('pending','approved','active','completed','revoked') NOT NULL DEFAULT 'pending',
  valid_from DATE NOT NULL,
  valid_to DATE NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY construction_permits_tenant_index (tenant_id),
  KEY construction_permits_property_index (property_id),
  KEY construction_permits_applicant_index (applicant_user_id),
  CONSTRAINT construction_permits_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT construction_permits_property_fk FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  CONSTRAINT construction_permits_applicant_fk FOREIGN KEY (applicant_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE elections (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  starts_at TIMESTAMP NOT NULL,
  ends_at TIMESTAMP NOT NULL,
  status ENUM('draft','open','closed','published') NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY elections_tenant_index (tenant_id),
  CONSTRAINT elections_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE election_candidates (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  election_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  position ENUM('president','vice_president','secretary','treasurer','auditor','bod_member') NOT NULL,
  platform_statement TEXT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY election_candidates_election_user_position_unique (election_id,user_id,position),
  CONSTRAINT election_candidates_election_fk FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE,
  CONSTRAINT election_candidates_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE election_votes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  election_id BIGINT UNSIGNED NOT NULL,
  candidate_id BIGINT UNSIGNED NOT NULL,
  voter_user_id BIGINT UNSIGNED NOT NULL,
  property_id BIGINT UNSIGNED NOT NULL,
  cast_at TIMESTAMP NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY election_votes_unique (election_id,property_id,candidate_id),
  KEY election_votes_candidate_index (candidate_id),
  KEY election_votes_voter_index (voter_user_id),
  KEY election_votes_property_index (property_id),
  CONSTRAINT election_votes_election_fk FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE,
  CONSTRAINT election_votes_candidate_fk FOREIGN KEY (candidate_id) REFERENCES election_candidates(id) ON DELETE CASCADE,
  CONSTRAINT election_votes_voter_fk FOREIGN KEY (voter_user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT election_votes_property_fk FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE board_resolutions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  resolution_no VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  summary TEXT NOT NULL,
  document_path VARCHAR(255) NULL,
  enacted_date DATE NOT NULL,
  status ENUM('draft','active','archived') NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY board_resolutions_tenant_no_unique (tenant_id,resolution_no),
  CONSTRAINT board_resolutions_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE announcements (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  created_by_user_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  send_sms BOOLEAN NOT NULL DEFAULT 0,
  sms_sent_at TIMESTAMP NULL,
  published_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY announcements_tenant_index (tenant_id),
  KEY announcements_creator_index (created_by_user_id),
  CONSTRAINT announcements_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT announcements_creator_fk FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE community_activities (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  location VARCHAR(255) NOT NULL,
  starts_at TIMESTAMP NOT NULL,
  ends_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY community_activities_tenant_index (tenant_id),
  CONSTRAINT community_activities_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE sanitation_schedules (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  phase_or_street VARCHAR(255) NOT NULL,
  waste_type ENUM('biodegradable','non_biodegradable','recyclable','bulk') NOT NULL,
  collection_days VARCHAR(255) NOT NULL,
  time_window VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY sanitation_schedules_tenant_index (tenant_id),
  CONSTRAINT sanitation_schedules_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

CREATE TABLE garbage_truck_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id BIGINT UNSIGNED NOT NULL,
  truck_identifier VARCHAR(255) NOT NULL,
  current_phase VARCHAR(255) NOT NULL,
  status ENUM('idle','en_route','collecting','completed') NOT NULL DEFAULT 'idle',
  updated_by_user_id BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  PRIMARY KEY (id),
  KEY garbage_truck_logs_tenant_index (tenant_id),
  KEY garbage_truck_logs_updater_index (updated_by_user_id),
  CONSTRAINT garbage_truck_logs_tenant_fk FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  CONSTRAINT garbage_truck_logs_updater_fk FOREIGN KEY (updated_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_unicode_ci;

INSERT INTO hoa_modules (module_key,name,category,description,is_core,depends_on,created_at,updated_at) VALUES
('property_registry','Property Registry','governance','House and lot, block, lot, ownership, and property records.',1,NULL,NOW(),NOW()),
('billing_dues','Billing and HOA Dues','finance','HOA dues invoices, penalties, payment records, and delinquency.',1,NULL,NOW(),NOW()),
('resident_directory','Resident Directory','governance','Resident homeowners, occupancy records, and emergency contacts.',1,NULL,NOW(),NOW()),
('announcements','Announcements','governance','Tenant-wide announcements and SMS publishing.',1,NULL,NOW(),NOW()),
('guard_chat','Guard Chat and Incidents','security','Direct guard messaging, incident reports, and bogus-report strikes.',1,NULL,NOW(),NOW()),
('gate_passes','Gate and Visitor Passes','security','Visitor, delivery, helper, contractor, and vehicle passes.',0,'["guard_chat"]',NOW(),NOW()),
('cctv_anpr','CCTV and ANPR','security','ANPR and manual gate plate logs.',0,'["guard_chat"]',NOW(),NOW()),
('water_billing','Water Sub-Meter Billing','finance','Property sub-meter readings and water invoice generation.',0,'["billing_dues","property_registry"]',NOW(),NOW()),
('vacant_lot_fee','Vacant Lot Fees','finance','Clearing and maintenance fees for vacant lots.',0,'["billing_dues","property_registry"]',NOW(),NOW()),
('financial_management','Financial Management','finance','Income, expenses, receipts, references, and tenant ledgers.',0,'["billing_dues"]',NOW(),NOW()),
('facilities','Facility Reservations','facilities','Facility availability, bookings, rates, and deposits.',0,NULL,NOW(),NOW()),
('maintenance','Maintenance Work Orders','facilities','Property and facility maintenance work orders.',0,NULL,NOW(),NOW()),
('community_reports','Community Reports','governance','Streetlight, road, water line, animal, and tree reports.',0,NULL,NOW(),NOW()),
('construction_permits','Construction Permits','governance','Contractor permits, work scope, bonds, and validity periods.',0,'["property_registry"]',NOW(),NOW()),
('elections','HOA Elections','governance','Election setup, candidates, voting, and publication.',0,NULL,NOW(),NOW()),
('board_resolutions','Board Resolutions','governance','Board resolutions and enacted documents.',0,NULL,NOW(),NOW()),
('community_activities','Community Activities','governance','Schedules and locations for community activities.',0,NULL,NOW(),NOW()),
('sanitation','Sanitation Schedules','sanitation','Waste collection schedules and garbage truck operations.',0,NULL,NOW(),NOW());

SET FOREIGN_KEY_CHECKS = 1;
