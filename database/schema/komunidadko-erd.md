# KomunidadKo database ERD

This diagram documents the entities and declared foreign-key relationships in
[`komunidadko-schema.sql`](./komunidadko-schema.sql) and the SQL migrations.
It is not a verification of the currently running PostgreSQL database.

The diagram lists primary keys, foreign keys, and selected domain fields to
keep it readable. Fields not shown in the diagram are still present in the
schema.

```mermaid
erDiagram
    tenants {
        bigint id PK
        string name
        string slug UK
        string code UK
        string status
    }
    hoa_modules {
        bigint id PK
        string module_key UK
        string name
        string category
        boolean is_core
        text depends_on
    }
    tenant_modules {
        bigint id PK
        bigint tenant_id FK
        string module_key FK
        boolean is_enabled
        text config_json
    }
    users {
        bigint id PK
        bigint tenant_id FK
        string email UK
        string role
        string status
    }
    personal_access_tokens {
        bigint id PK
        string tokenable_type
        bigint tokenable_id
        string token UK
    }
    email_verifications {
        bigint id PK
        bigint user_id FK
        string email
        string otp_code_hash
        timestamp expires_at
    }
    owner_registration_batches {
        bigint id PK
        bigint owner_user_id FK, nullable
        bigint registration_request_id FK, UK
        string reference_code UK
        string status
        string applicant_position
        string hoa_name
        string hoa_registration_status
        date hoa_established_date
    }
    owner_account_activation_tokens {
        bigint id PK
        bigint user_id FK, UK
        string token_hash UK
        timestamp expires_at
    }
    subdivision_applications {
        bigint id PK
        bigint registration_batch_id FK
        bigint account_user_id FK
        bigint tenant_id FK
        string subdivision_name
        string applicant_role
        string status
    }
    subdivision_application_details {
        bigint application_id PK, FK
        string region_code
        string province_code
        string city_code
        string barangay_code
        string applicant_relationship
        string hoa_name
        string dhsud_registration_status
        string dhsud_registration_number
        date established_date
        integer approximate_households
    }
    subdivision_application_documents {
        bigint id PK
        bigint registration_batch_id FK
        bigint application_id FK
        string document_type
        string storage_key UK
        string content_type
        bigint file_size
    }
    account_registration_requests {
        bigint id PK
        string email
        string password_hash nullable
        string status
        string draft_token_hash UK
        json application_payload
    }
    ph_regions {
        string code PK
        string psgc10_code UK
        string name
        string region_name
    }
    ph_provinces {
        string code PK
        string psgc10_code UK
        string region_code FK
        string name
    }
    ph_cities {
        string code PK
        string psgc10_code UK
        string region_code FK
        string province_code FK
        string name
        string postal_code
    }
    ph_barangays {
        string code PK
        string psgc10_code UK
        string city_code FK
        string name
    }
    user_tenants {
        bigint user_id PK, FK
        bigint tenant_id PK, FK
        string role
        boolean is_primary
    }
    password_reset_tokens {
        string email PK
        string token
    }
    notifications {
        string id PK
        string notifiable_type
        bigint notifiable_id
        text data
    }
    user_device_tokens {
        bigint id PK
        bigint tenant_id FK
        bigint user_id FK
        string fcm_token UK
        string platform
    }
    homeowner_profiles {
        bigint id PK
        bigint tenant_id FK
        bigint user_id FK
        string public_code
        string occupancy_type
    }
    audit_logs {
        bigint id PK
        bigint tenant_id FK
        bigint actor_user_id FK
        string action
        string target_type
        bigint target_id
    }
    properties {
        bigint id PK
        bigint tenant_id FK
        string phase
        string block
        string lot
        string property_type
        boolean is_vacant_lot
    }
    property_ownerships {
        bigint id PK
        bigint tenant_id FK
        bigint property_id FK
        bigint owner_user_id FK
        date start_date
        date end_date
    }
    census_records {
        bigint id PK
        bigint tenant_id FK
        bigint property_id FK
        bigint submitted_by_user_id FK
        smallint census_year
        text household_members_json
    }
    billing_invoices {
        bigint id PK
        bigint tenant_id FK
        bigint property_id FK
        bigint homeowner_profile_id FK
        string invoice_no UK
        string billing_type
        decimal amount
        string status
    }
    payments {
        bigint id PK
        bigint tenant_id FK
        bigint invoice_id FK
        bigint recorded_by_user_id FK
        decimal amount_paid
        string payment_method
        timestamp paid_at
    }
    water_meter_readings {
        bigint id PK
        bigint tenant_id FK
        bigint property_id FK
        bigint invoice_id FK
        bigint read_by_user_id FK
        decimal previous_reading
        decimal current_reading
        decimal consumption
    }
    financial_entries {
        bigint id PK
        bigint tenant_id FK
        bigint recorded_by_user_id FK
        string entry_type
        string category
        decimal amount
        date occurred_on
    }
    guard_shifts {
        bigint id PK
        bigint tenant_id FK
        bigint guard_user_id FK
        string gate_post
        timestamp started_at
        timestamp ended_at
    }
    registered_vehicles {
        bigint id PK
        bigint tenant_id FK
        bigint property_id FK
        bigint owner_user_id FK
        string plate_no
        string vehicle_category
    }
    gate_passes {
        bigint id PK
        bigint tenant_id FK
        bigint property_id FK
        bigint homeowner_user_id FK
        bigint verified_by_guard_id FK
        string pass_type
        string status
    }
    plate_logs {
        bigint id PK
        bigint tenant_id FK
        string plate_no
        string capture_source
        string gate_name
        timestamp logged_at
    }
    guard_incidents {
        bigint id PK
        bigint tenant_id FK
        bigint reporter_user_id FK
        bigint assigned_guard_id FK
        string category
        string status
        string firebase_thread_id
    }
    bogus_report_strikes {
        bigint id PK
        bigint tenant_id FK
        bigint user_id FK
        bigint incident_id FK
        bigint issued_by_user_id FK
        string penalty_action
    }
    facilities {
        bigint id PK
        bigint tenant_id FK
        string name
        decimal rate_resident
        decimal rate_non_resident
        decimal deposit_amount
    }
    facility_bookings {
        bigint id PK
        bigint tenant_id FK
        bigint facility_id FK
        bigint user_id FK
        timestamp start_at
        timestamp end_at
        decimal total_fee
        string status
    }
    community_reports {
        bigint id PK
        bigint tenant_id FK
        bigint property_id FK
        bigint reporter_user_id FK
        string category
        string status
    }
    maintenance_work_orders {
        bigint id PK
        bigint tenant_id FK
        bigint facility_id FK
        bigint property_id FK
        bigint community_report_id FK
        string maintenance_type
        string status
    }
    construction_permits {
        bigint id PK
        bigint tenant_id FK
        bigint property_id FK
        bigint applicant_user_id FK
        string contractor_name
        decimal bond_amount
        string status
    }
    elections {
        bigint id PK
        bigint tenant_id FK
        string title
        timestamp starts_at
        timestamp ends_at
        string status
    }
    election_candidates {
        bigint id PK
        bigint election_id FK
        bigint user_id FK
        string position
    }
    election_votes {
        bigint id PK
        bigint election_id FK
        bigint candidate_id FK
        bigint voter_user_id FK
        bigint property_id FK
        timestamp cast_at
    }
    board_resolutions {
        bigint id PK
        bigint tenant_id FK
        string resolution_no
        string title
        date enacted_date
        string status
    }
    announcements {
        bigint id PK
        bigint tenant_id FK
        bigint created_by_user_id FK
        string title
        timestamp published_at
    }
    community_activities {
        bigint id PK
        bigint tenant_id FK
        string title
        string location
        timestamp starts_at
        timestamp ends_at
    }
    sanitation_schedules {
        bigint id PK
        bigint tenant_id FK
        string phase_or_street
        string waste_type
        string collection_days
    }
    garbage_truck_logs {
        bigint id PK
        bigint tenant_id FK
        bigint updated_by_user_id FK
        string truck_identifier
        string current_phase
        string status
    }

    tenants ||--o{ users : contains
    tenants ||--o{ tenant_modules : configures
    hoa_modules ||--o{ tenant_modules : selected_as
    tenants ||--o{ user_device_tokens : owns
    users ||--o{ user_device_tokens : registers
    users ||--o{ email_verifications : verifies
    users o|--o{ owner_registration_batches : owns
    account_registration_requests o|--o| owner_registration_batches : starts
    users ||--o| owner_account_activation_tokens : activates
    owner_registration_batches ||--o{ subdivision_applications : groups
    users o|--o{ subdivision_applications : owns_account
    subdivision_applications ||--|| subdivision_application_details : records_location
    ph_regions ||--o{ ph_provinces : contains
    ph_regions ||--o{ ph_cities : contains
    ph_provinces o|--o{ ph_cities : contains
    ph_cities ||--o{ ph_barangays : contains
    owner_registration_batches ||--o{ subdivision_application_documents : stores
    subdivision_applications o|--o{ subdivision_application_documents : supports
    users ||--o{ user_tenants : joins
    tenants ||--o{ user_tenants : has_members
    tenants ||--o{ homeowner_profiles : registers
    users ||--o{ homeowner_profiles : has_profile
    tenants o|--o{ audit_logs : records
    users o|--o{ audit_logs : acts_in

    tenants ||--o{ properties : registers
    tenants ||--o{ property_ownerships : records
    properties ||--o{ property_ownerships : has_owners
    users ||--o{ property_ownerships : owns
    tenants ||--o{ census_records : stores
    properties ||--o{ census_records : surveyed_for
    users ||--o{ census_records : submits

    tenants ||--o{ billing_invoices : issues
    properties ||--o{ billing_invoices : billed_for
    homeowner_profiles ||--o{ billing_invoices : receives
    tenants ||--o{ payments : receives
    billing_invoices ||--o{ payments : paid_by
    users o|--o{ payments : records
    tenants ||--o{ water_meter_readings : stores
    properties ||--o{ water_meter_readings : measured_for
    billing_invoices o|--o{ water_meter_readings : billed_on
    users ||--o{ water_meter_readings : reads
    tenants ||--o{ financial_entries : records
    users ||--o{ financial_entries : enters

    tenants ||--o{ guard_shifts : schedules
    users ||--o{ guard_shifts : works
    tenants ||--o{ registered_vehicles : registers
    properties o|--o{ registered_vehicles : associated_with
    users ||--o{ registered_vehicles : owns
    tenants ||--o{ gate_passes : issues
    properties ||--o{ gate_passes : for_property
    users ||--o{ gate_passes : requests
    users o|--o{ gate_passes : verifies
    tenants ||--o{ plate_logs : captures
    tenants ||--o{ guard_incidents : tracks
    users ||--o{ guard_incidents : reports
    users o|--o{ guard_incidents : assigned_to
    tenants ||--o{ bogus_report_strikes : tracks
    users ||--o{ bogus_report_strikes : receives
    guard_incidents ||--o{ bogus_report_strikes : results_in
    users ||--o{ bogus_report_strikes : issues

    tenants ||--o{ facilities : operates
    facilities ||--o{ facility_bookings : reserved_in
    users ||--o{ facility_bookings : books
    tenants ||--o{ facility_bookings : records
    tenants ||--o{ community_reports : receives
    properties o|--o{ community_reports : concerns
    users ||--o{ community_reports : submits
    tenants ||--o{ maintenance_work_orders : manages
    facilities o|--o{ maintenance_work_orders : maintained_by
    properties o|--o{ maintenance_work_orders : maintained_by
    community_reports o|--o{ maintenance_work_orders : may_create
    tenants ||--o{ construction_permits : issues
    properties ||--o{ construction_permits : applies_to
    users ||--o{ construction_permits : applies

    tenants ||--o{ elections : holds
    elections ||--o{ election_candidates : includes
    users ||--o{ election_candidates : runs_as
    elections ||--o{ election_votes : collects
    election_candidates ||--o{ election_votes : receives
    users ||--o{ election_votes : casts
    properties ||--o{ election_votes : votes_for
    tenants ||--o{ board_resolutions : adopts
    tenants ||--o{ announcements : publishes
    users ||--o{ announcements : creates
    tenants ||--o{ community_activities : schedules
    tenants ||--o{ sanitation_schedules : sets
    tenants ||--o{ garbage_truck_logs : tracks
    users o|--o{ garbage_truck_logs : updates
```

## Coverage and limitations

The nullable `account_registration_requests.application_payload` column remains
for compatibility with historical records, but the current registration
service no longer writes it. New submissions are stored in the normalized
request, batch, application, and detail records; historical JSON values should
not be removed until their data has been verified against those records and a
retention policy is approved.

The schema seeds **18 domain modules**: the five listed core modules and 13
listed optional modules. `hoa_modules` and `tenant_modules` support module
catalogue and per-community selection/configuration. Module selection is
therefore represented as configuration data, not a separate operational
module.

The schema is a reasonable starting model for the listed domains, but it does
not yet represent every workflow or integration implied by their names:

- **Guard chat:** incidents store an optional `firebase_thread_id`, but there
  are no chat conversation or message tables. Message storage and delivery
  depend on the external Firebase integration.
- **Help chatbot:** there are no chatbot conversations, messages, help/FAQ
  articles, feedback, or escalation records. These need to be added if the
  application must persist those features itself.
- **Vacant-lot fees:** property vacancy/clearing state and a generic invoice
  billing type exist, but there is no dedicated clearing work/assessment
  record or direct link from a fee invoice to that work.
- **Gate logs / ANPR:** gate-pass status and plate captures are represented.
  There is no separate immutable gate-event history, camera/device registry,
  recognition confidence, or camera integration; plate recognition itself is
  outside the schema.
- **Financial management:** `financial_entries` records income/expense entries
  but is not a double-entry ledger and is not directly linked to invoices or
  payments.
- **Facility deposits and billing:** facilities have deposit/rate values and
  bookings have a total fee, but no booking payment/deposit transactions or
  invoice link are modeled.
- **Census and vehicle details:** household members, vehicles, and pets in
  census records are JSON fields rather than individually related records.
- **Election integrity:** vote rows reference an election and a candidate
  independently; the schema does not enforce that the candidate belongs to
  that same election.

The token and notification tables use polymorphic owner columns, so their
relationships are intentionally not drawn as ordinary foreign keys.
