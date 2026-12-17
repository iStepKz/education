-- PostgreSQL 16, empty database only. No extensions or application accounts.
BEGIN;
SET LOCAL search_path = public;

CREATE TABLE roles (
    code text PRIMARY KEY CHECK (code ~ '^[a-z][a-z_]*$')
);
INSERT INTO roles (code) VALUES
    ('owner'), ('super_admin'), ('admin'), ('author'), ('instructor'),
    ('curator'), ('student'), ('company_manager'), ('sales_manager'), ('partner');

CREATE TABLE permissions (
    code text PRIMARY KEY CHECK (btrim(code) <> ''),
    owner_only boolean NOT NULL DEFAULT false,
    UNIQUE (code, owner_only)
);
CREATE TABLE role_permissions (
    role text NOT NULL REFERENCES roles(code),
    permission text NOT NULL,
    owner_only boolean NOT NULL DEFAULT false,
    PRIMARY KEY (role, permission),
    FOREIGN KEY (permission, owner_only) REFERENCES permissions(code, owner_only),
    CHECK (NOT owner_only OR role = 'owner')
);
INSERT INTO permissions (code, owner_only) VALUES
    ('super_admin.assign', true), ('settings.critical', true), ('finance.delegate', true),
    ('clients.authorize_full_export', true), ('ownership.transfer', true),
    ('admin.view', false), ('courses.edit_own', false), ('courses.teach_assigned', false),
    ('courses.curate_assigned', false), ('courses.learn_own', false),
    ('organization.manage_own', false), ('clients.manage_assigned', false),
    ('leads.view_shared', false);
INSERT INTO role_permissions SELECT 'owner', code, owner_only FROM permissions;
INSERT INTO role_permissions (role, permission) VALUES
    ('super_admin', 'admin.view'), ('admin', 'admin.view'), ('author', 'courses.edit_own'),
    ('instructor', 'courses.teach_assigned'), ('curator', 'courses.curate_assigned'),
    ('student', 'courses.learn_own'), ('company_manager', 'organization.manage_own'),
    ('sales_manager', 'clients.manage_assigned'), ('partner', 'leads.view_shared');

CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE CHECK (email = btrim(email) AND email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
    full_name text NOT NULL CHECK (btrim(full_name) <> ''),
    phone text,
    company text,
    position text,
    password_hash text NOT NULL CHECK (btrim(password_hash) <> ''),
    email_verified_at timestamptz,
    disabled_at timestamptz,
    role text NOT NULL DEFAULT 'student' REFERENCES roles(code),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_ci ON users (lower(email));
CREATE INDEX users_by_role ON users (role, created_at);

CREATE TABLE sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id),
    token_hash text NOT NULL UNIQUE CHECK (btrim(token_hash) <> ''),
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    mfa_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (expires_at > created_at),
    CHECK (revoked_at >= created_at),
    CHECK (mfa_at < expires_at)
);
CREATE INDEX sessions_by_user ON sessions (user_id, expires_at DESC) WHERE revoked_at IS NULL;
CREATE INDEX sessions_expiry ON sessions (expires_at);

CREATE TABLE consents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id),
    document text NOT NULL CHECK (btrim(document) <> ''),
    version text NOT NULL CHECK (btrim(version) <> ''),
    accepted_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz CHECK (revoked_at >= accepted_at),
    UNIQUE (id, user_id)
);
CREATE UNIQUE INDEX consents_current ON consents (user_id, document, version) WHERE revoked_at IS NULL;

CREATE TABLE audit_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id uuid REFERENCES users(id),
    action text NOT NULL CHECK (btrim(action) <> ''),
    created_at timestamptz NOT NULL DEFAULT now(),
    metadata jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(metadata) = 'object')
);
CREATE INDEX audit_logs_recent ON audit_logs (created_at DESC);
CREATE INDEX audit_logs_by_actor ON audit_logs (actor_id, created_at DESC);
CREATE INDEX audit_logs_by_action ON audit_logs (action, created_at DESC);

CREATE FUNCTION reject_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION '% is append-only', TG_TABLE_NAME USING ERRCODE = '55000';
END;
$$;
CREATE TRIGGER audit_logs_append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON audit_logs
    FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER consents_keep_history BEFORE DELETE OR TRUNCATE ON consents
    FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER consents_keep_facts BEFORE UPDATE OF id, user_id, document, version, accepted_at ON consents
    FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER consents_revoke_once BEFORE UPDATE ON consents
    FOR EACH ROW WHEN (OLD.revoked_at IS NOT NULL) EXECUTE FUNCTION reject_mutation();

CREATE TABLE security_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES users(id),
    event_type text NOT NULL CHECK (btrim(event_type) <> ''),
    severity text NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX security_events_recent ON security_events (severity, created_at DESC);
CREATE INDEX security_events_user ON security_events (user_id, created_at DESC);

CREATE TABLE settings (
    key text PRIMARY KEY CHECK (btrim(key) <> ''),
    value jsonb NOT NULL,
    updated_by uuid NOT NULL REFERENCES users(id),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id),
    kind text NOT NULL CHECK (btrim(kind) <> ''),
    body text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    read_at timestamptz CHECK (read_at >= created_at)
);
CREATE INDEX notifications_inbox ON notifications (user_id, created_at DESC);

CREATE TABLE organizations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (btrim(name) <> ''),
    created_at timestamptz NOT NULL DEFAULT now(),
    disabled_at timestamptz
);
CREATE TABLE organization_members (
    organization_id uuid NOT NULL REFERENCES organizations(id),
    user_id uuid NOT NULL REFERENCES users(id),
    role text NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'manager')),
    joined_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz CHECK (revoked_at >= joined_at),
    PRIMARY KEY (organization_id, user_id)
);
CREATE INDEX organization_members_by_user ON organization_members (user_id, organization_id);

CREATE TABLE certificate_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (btrim(name) <> ''),
    version integer NOT NULL CHECK (version > 0),
    object_key text NOT NULL CHECK (btrim(object_key) <> '' AND object_key NOT LIKE '%://%'),
    layout jsonb NOT NULL CHECK (jsonb_typeof(layout) = 'object'),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (name, version)
);
CREATE TRIGGER certificate_templates_versioned BEFORE UPDATE OR DELETE OR TRUNCATE ON certificate_templates
    FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();

CREATE TABLE course_categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL UNIQUE CHECK (btrim(slug) <> ''),
    name text NOT NULL CHECK (btrim(name) <> '')
);
CREATE TABLE courses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id uuid REFERENCES course_categories(id),
    slug text NOT NULL UNIQUE CHECK (btrim(slug) <> ''),
    title text NOT NULL CHECK (btrim(title) <> ''),
    description text,
    language text NOT NULL DEFAULT 'ru',
    level text,
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','preview','published','hidden','archived')),
    price_minor bigint NOT NULL DEFAULT 0 CHECK (price_minor >= 0),
    currency text NOT NULL DEFAULT 'KZT' CHECK (currency ~ '^[A-Z]{3}$'),
    access_days integer CHECK (access_days > 0),
    certificate_template_id uuid REFERENCES certificate_templates(id),
    completion_rules jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(completion_rules) = 'object'),
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX courses_catalog ON courses (category_id, language, price_minor) WHERE status = 'published';
CREATE TABLE course_authors (
    course_id uuid NOT NULL REFERENCES courses(id),
    user_id uuid NOT NULL REFERENCES users(id),
    role text NOT NULL DEFAULT 'author' CHECK (role IN ('author','instructor','curator')),
    PRIMARY KEY (course_id, user_id, role)
);
CREATE INDEX course_authors_user ON course_authors (user_id, course_id);
CREATE TABLE modules (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id uuid NOT NULL REFERENCES courses(id),
    title text NOT NULL CHECK (btrim(title) <> ''),
    position integer NOT NULL CHECK (position > 0),
    UNIQUE (id, course_id),
    UNIQUE (course_id, position) DEFERRABLE
);
CREATE TABLE video_assets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id uuid NOT NULL REFERENCES courses(id),
    object_key text NOT NULL UNIQUE CHECK (btrim(object_key) <> '' AND object_key NOT LIKE '%://%'),
    duration_seconds integer CHECK (duration_seconds > 0),
    status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing','ready','failed','disabled')),
    UNIQUE (id, course_id)
);
CREATE TABLE lessons (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id uuid NOT NULL,
    module_id uuid NOT NULL,
    title text NOT NULL CHECK (btrim(title) <> ''),
    position integer NOT NULL CHECK (position > 0),
    body text,
    video_asset_id uuid,
    is_preview boolean NOT NULL DEFAULT false,
    required boolean NOT NULL DEFAULT true,
    FOREIGN KEY (module_id, course_id) REFERENCES modules(id, course_id),
    FOREIGN KEY (video_asset_id, course_id) REFERENCES video_assets(id, course_id),
    UNIQUE (id, course_id),
    UNIQUE (module_id, position) DEFERRABLE
);
CREATE INDEX lessons_by_course ON lessons (course_id);

-- One course per order. Monetary values are exact minor units, never floats.
CREATE TABLE promo_codes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE CHECK (code = upper(btrim(code)) AND code <> ''),
    course_id uuid REFERENCES courses(id),
    discount_percent smallint NOT NULL CHECK (discount_percent BETWEEN 1 AND 100),
    valid_from timestamptz NOT NULL DEFAULT now(),
    valid_until timestamptz CHECK (valid_until > valid_from),
    usage_limit integer CHECK (usage_limit > 0)
);
CREATE TABLE orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    idempotency_key text NOT NULL CHECK (btrim(idempotency_key) <> ''),
    user_id uuid NOT NULL REFERENCES users(id),
    organization_id uuid,
    course_id uuid NOT NULL REFERENCES courses(id),
    seats integer NOT NULL DEFAULT 1 CHECK (seats > 0),
    consent_id uuid,
    promo_code_id uuid REFERENCES promo_codes(id),
    discount_minor bigint NOT NULL DEFAULT 0 CHECK (discount_minor >= 0),
    amount_minor bigint NOT NULL CHECK (amount_minor > 0),
    currency text NOT NULL DEFAULT 'KZT' CHECK (currency ~ '^[A-Z]{3}$'),
    status text NOT NULL DEFAULT 'pending' CHECK (status IN
        ('pending','paid','cancelled','failed','refunded','partially_refunded')),
    refunded_minor bigint NOT NULL DEFAULT 0 CHECK (refunded_minor BETWEEN 0 AND amount_minor),
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (organization_id IS NOT NULL OR seats = 1),
    CHECK ((status = 'refunded') = (refunded_minor = amount_minor)),
    CHECK ((status = 'partially_refunded') = (refunded_minor BETWEEN 1 AND amount_minor - 1)),
    FOREIGN KEY (organization_id, user_id) REFERENCES organization_members(organization_id, user_id),
    FOREIGN KEY (consent_id, user_id) REFERENCES consents(id, user_id),
    UNIQUE (user_id, idempotency_key),
    UNIQUE (id, amount_minor, currency),
    UNIQUE (id, user_id, course_id),
    UNIQUE (id, organization_id, course_id, seats)
);
CREATE INDEX orders_history ON orders (user_id, created_at DESC);
CREATE INDEX orders_org ON orders (organization_id, created_at DESC) WHERE organization_id IS NOT NULL;
CREATE INDEX orders_by_status ON orders (status, created_at);
CREATE INDEX orders_by_promo ON orders (promo_code_id) WHERE promo_code_id IS NOT NULL;

-- Only verified captures and settled refunds go into the ledgers.
CREATE TABLE payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL UNIQUE,
    provider text NOT NULL CHECK (btrim(provider) <> ''),
    provider_payment_id text NOT NULL CHECK (btrim(provider_payment_id) <> ''),
    idempotency_key text NOT NULL CHECK (btrim(idempotency_key) <> ''),
    amount_minor bigint NOT NULL CHECK (amount_minor > 0),
    currency text NOT NULL,
    confirmed_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (order_id, amount_minor, currency) REFERENCES orders(id, amount_minor, currency),
    UNIQUE (provider, provider_payment_id),
    UNIQUE (provider, idempotency_key),
    UNIQUE (id, provider, currency)
);
CREATE TABLE refunds (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id uuid NOT NULL,
    provider text NOT NULL,
    provider_refund_id text NOT NULL CHECK (btrim(provider_refund_id) <> ''),
    idempotency_key text NOT NULL CHECK (btrim(idempotency_key) <> ''),
    amount_minor bigint NOT NULL CHECK (amount_minor > 0),
    currency text NOT NULL,
    confirmed_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (payment_id, provider, currency) REFERENCES payments(id, provider, currency),
    UNIQUE (provider, provider_refund_id),
    UNIQUE (provider, idempotency_key)
);
CREATE INDEX refunds_by_payment ON refunds (payment_id);
CREATE TRIGGER payments_append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON payments
    FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER refunds_append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON refunds
    FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();

-- AFTER INSERT: a retry skipped by ON CONFLICT DO NOTHING has no side effects.
CREATE FUNCTION record_settlement() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
BEGIN
    IF TG_TABLE_NAME = 'payments' THEN
        UPDATE orders SET status = 'paid'
        WHERE id = NEW.order_id AND status = 'pending'
          AND EXISTS (SELECT 1 FROM consents c WHERE c.id = orders.consent_id
                      AND c.revoked_at IS NULL AND c.accepted_at <= NEW.confirmed_at);
    ELSE
        -- Update the same row atomically for competing partial refunds.
        UPDATE orders SET refunded_minor = refunded_minor + NEW.amount_minor,
            status = CASE WHEN amount_minor - refunded_minor = NEW.amount_minor
                          THEN 'refunded' ELSE 'partially_refunded' END
        WHERE id = (SELECT order_id FROM payments WHERE id = NEW.payment_id)
          AND status IN ('paid', 'partially_refunded')
          AND amount_minor - refunded_minor >= NEW.amount_minor;
    END IF;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid settlement for order' USING ERRCODE = '23514';
    END IF;
    INSERT INTO audit_logs (action, metadata)
        VALUES (TG_TABLE_NAME || '.confirmed', jsonb_build_object('id', NEW.id));
    RETURN NEW;
END;
$$;
CREATE TRIGGER payments_settle AFTER INSERT ON payments FOR EACH ROW EXECUTE FUNCTION record_settlement();
CREATE TRIGGER refunds_settle AFTER INSERT ON refunds FOR EACH ROW EXECUTE FUNCTION record_settlement();

CREATE TABLE licenses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES organizations(id),
    course_id uuid NOT NULL REFERENCES courses(id),
    order_id uuid UNIQUE REFERENCES payments(order_id),
    seats integer NOT NULL CHECK (seats > 0),
    starts_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz CHECK (expires_at > starts_at),
    revoked_at timestamptz,
    FOREIGN KEY (order_id, organization_id, course_id, seats) REFERENCES orders(id, organization_id, course_id, seats),
    UNIQUE (id, organization_id, course_id)
);
CREATE INDEX licenses_by_org ON licenses (organization_id, course_id);

CREATE TABLE enrollments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id),
    course_id uuid NOT NULL REFERENCES courses(id),
    source text NOT NULL CHECK (source IN ('free','invitation','purchase','license')),
    order_id uuid UNIQUE REFERENCES payments(order_id),
    organization_id uuid,
    license_id uuid,
    seat_number integer CHECK (seat_number > 0),
    starts_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz CHECK (expires_at > starts_at),
    revoked_at timestamptz,
    completed_at timestamptz CHECK (completed_at >= starts_at),
    CHECK ((source = 'purchase') = (order_id IS NOT NULL)),
    CHECK ((source = 'license') = (organization_id IS NOT NULL)),
    CHECK ((source = 'license') = (license_id IS NOT NULL)),
    CHECK ((source = 'license') = (seat_number IS NOT NULL)),
    FOREIGN KEY (order_id, user_id, course_id) REFERENCES orders(id, user_id, course_id),
    FOREIGN KEY (organization_id, user_id) REFERENCES organization_members(organization_id, user_id),
    FOREIGN KEY (license_id, organization_id, course_id) REFERENCES licenses(id, organization_id, course_id),
    UNIQUE (id, course_id),
    UNIQUE (id, user_id, course_id)
);
CREATE UNIQUE INDEX enrollments_one_seat ON enrollments (license_id, seat_number)
    WHERE license_id IS NOT NULL AND revoked_at IS NULL;
CREATE UNIQUE INDEX enrollments_one_access ON enrollments (user_id, course_id, organization_id)
    NULLS NOT DISTINCT WHERE revoked_at IS NULL;
CREATE INDEX enrollments_by_org ON enrollments (organization_id, user_id) WHERE organization_id IS NOT NULL;
CREATE INDEX enrollments_by_course ON enrollments (course_id, completed_at);

-- Validate the grant at write time and recompute effective access on every read.
CREATE VIEW active_enrollments WITH (security_invoker = true) AS
SELECT e.*
FROM enrollments e
JOIN users u ON u.id = e.user_id
JOIN courses c ON c.id = e.course_id
LEFT JOIN licenses l ON l.id = e.license_id
LEFT JOIN organization_members m ON m.organization_id = e.organization_id AND m.user_id = e.user_id
LEFT JOIN organizations org ON org.id = e.organization_id
LEFT JOIN orders o ON o.id = coalesce(e.order_id, l.order_id)
WHERE u.disabled_at IS NULL AND e.revoked_at IS NULL AND e.starts_at <= now()
  AND (e.expires_at IS NULL OR e.expires_at > now())
  AND (e.source <> 'purchase' OR o.organization_id IS NULL)
  AND (o.id IS NULL OR o.status IN ('paid', 'partially_refunded'))
  AND (e.source <> 'license' OR (
      org.disabled_at IS NULL AND m.revoked_at IS NULL AND l.revoked_at IS NULL
      AND l.starts_at <= now() AND (l.expires_at IS NULL OR l.expires_at > now())
      AND e.seat_number <= l.seats
  ));

CREATE FUNCTION validate_enrollment() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
BEGIN
    IF NEW.revoked_at IS NULL AND (
        NOT EXISTS (SELECT 1 FROM active_enrollments WHERE id = NEW.id)
        OR (NEW.source = 'free' AND NOT EXISTS
            (SELECT 1 FROM courses WHERE id = NEW.course_id AND price_minor = 0))
    ) THEN
        RAISE EXCEPTION 'Invalid course grant' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER enrollments_grant AFTER INSERT OR UPDATE OF
    source, order_id, user_id, course_id, organization_id, license_id, seat_number, revoked_at, starts_at
    ON enrollments FOR EACH ROW EXECUTE FUNCTION validate_enrollment();

CREATE TABLE learning_progress (
    enrollment_id uuid NOT NULL,
    lesson_id uuid NOT NULL,
    course_id uuid NOT NULL,
    position_seconds integer NOT NULL DEFAULT 0 CHECK (position_seconds >= 0),
    watched_percent smallint NOT NULL DEFAULT 0 CHECK (watched_percent BETWEEN 0 AND 100),
    updated_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz,
    PRIMARY KEY (enrollment_id, lesson_id),
    FOREIGN KEY (enrollment_id, course_id) REFERENCES enrollments(id, course_id),
    FOREIGN KEY (lesson_id, course_id) REFERENCES lessons(id, course_id)
);
CREATE INDEX learning_progress_resume ON learning_progress (enrollment_id, updated_at DESC);
CREATE TABLE assignments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id uuid NOT NULL,
    course_id uuid NOT NULL,
    instructions text NOT NULL CHECK (btrim(instructions) <> ''),
    required boolean NOT NULL DEFAULT true,
    FOREIGN KEY (lesson_id, course_id) REFERENCES lessons(id, course_id),
    UNIQUE (id, course_id)
);
CREATE INDEX assignments_lesson ON assignments (lesson_id);
CREATE TABLE assignment_submissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id uuid NOT NULL,
    enrollment_id uuid NOT NULL,
    course_id uuid NOT NULL,
    response text NOT NULL,
    submitted_at timestamptz NOT NULL DEFAULT now(),
    approved boolean,
    reviewed_by uuid REFERENCES users(id),
    CHECK ((approved IS NULL) = (reviewed_by IS NULL)),
    FOREIGN KEY (assignment_id, course_id) REFERENCES assignments(id, course_id),
    FOREIGN KEY (enrollment_id, course_id) REFERENCES enrollments(id, course_id)
);
CREATE INDEX assignment_submissions_history ON assignment_submissions (enrollment_id, assignment_id, submitted_at DESC);
CREATE TABLE tests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id uuid NOT NULL REFERENCES courses(id),
    lesson_id uuid,
    title text NOT NULL CHECK (btrim(title) <> ''),
    pass_percent smallint NOT NULL CHECK (pass_percent BETWEEN 0 AND 100),
    max_attempts integer CHECK (max_attempts > 0),
    FOREIGN KEY (lesson_id, course_id) REFERENCES lessons(id, course_id),
    UNIQUE (id, course_id)
);
CREATE INDEX tests_by_course ON tests (course_id, lesson_id);
CREATE TABLE questions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    test_id uuid NOT NULL REFERENCES tests(id),
    prompt text NOT NULL CHECK (btrim(prompt) <> ''),
    position integer NOT NULL CHECK (position > 0),
    UNIQUE (test_id, position) DEFERRABLE
);
CREATE TABLE answers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id uuid NOT NULL REFERENCES questions(id),
    body text NOT NULL CHECK (btrim(body) <> ''),
    is_correct boolean NOT NULL DEFAULT false,
    position integer NOT NULL CHECK (position > 0),
    UNIQUE (question_id, position) DEFERRABLE
);
CREATE TABLE test_attempts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    enrollment_id uuid NOT NULL,
    test_id uuid NOT NULL,
    course_id uuid NOT NULL,
    attempt_number integer NOT NULL CHECK (attempt_number > 0),
    score_percent smallint CHECK (score_percent BETWEEN 0 AND 100),
    submitted_at timestamptz,
    UNIQUE (enrollment_id, test_id, attempt_number),
    FOREIGN KEY (test_id, course_id) REFERENCES tests(id, course_id),
    FOREIGN KEY (enrollment_id, course_id) REFERENCES enrollments(id, course_id)
);
CREATE TABLE reviews (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    enrollment_id uuid NOT NULL UNIQUE,
    course_id uuid NOT NULL,
    user_id uuid NOT NULL,
    rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
    body text,
    published_at timestamptz,
    FOREIGN KEY (enrollment_id, user_id, course_id) REFERENCES enrollments(id, user_id, course_id),
    UNIQUE (course_id, user_id)
);

-- Stable credential, separate immutable revisions. Offline participants need no account.
CREATE SEQUENCE certificate_serial;
CREATE TABLE certificates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    verification_id uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    idempotency_key text NOT NULL UNIQUE CHECK (btrim(idempotency_key) <> ''),
    registration_number text NOT NULL UNIQUE DEFAULT
        ('ISTEP-' || to_char(now() AT TIME ZONE 'Asia/Almaty', 'YYYY') || '-' ||
         to_char(nextval('certificate_serial'), 'FM9999999999999000000'))
        CHECK (registration_number ~ '^ISTEP-[0-9]{4}-[0-9]{6,}$'),
    enrollment_id uuid UNIQUE,
    user_id uuid REFERENCES users(id),
    course_id uuid REFERENCES courses(id),
    recipient_email text,
    organization_name text,
    course_name text NOT NULL CHECK (btrim(course_name) <> ''),
    hours numeric(8,2) NOT NULL CHECK (hours > 0 AND hours <> 'NaN'),
    completed_on date NOT NULL,
    issued_at timestamptz NOT NULL DEFAULT now(),
    issued_by uuid REFERENCES users(id),
    show_full_name boolean NOT NULL DEFAULT false,
    revoked_at timestamptz CHECK (revoked_at >= issued_at),
    revoked_by uuid REFERENCES users(id),
    CHECK ((revoked_at IS NULL) = (revoked_by IS NULL)),
    CHECK (completed_on <= (issued_at AT TIME ZONE 'Asia/Almaty')::date),
    CHECK ((enrollment_id IS NOT NULL AND user_id IS NOT NULL AND course_id IS NOT NULL)
        OR (enrollment_id IS NULL AND issued_by IS NOT NULL AND recipient_email IS NOT NULL
            AND recipient_email ~ '^[^@[:space:]]+@[^@[:space:]]+$')),
    FOREIGN KEY (enrollment_id, user_id, course_id) REFERENCES enrollments(id, user_id, course_id)
);
CREATE UNIQUE INDEX certificates_import_dedup ON certificates
    (lower(recipient_email), lower(btrim(course_name)), completed_on) WHERE enrollment_id IS NULL;
CREATE INDEX certificates_user ON certificates (user_id, issued_at DESC);
CREATE TABLE certificate_revisions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_id uuid NOT NULL REFERENCES certificates(id),
    revision integer NOT NULL CHECK (revision > 0),
    template_id uuid NOT NULL REFERENCES certificate_templates(id),
    full_name text NOT NULL CHECK (btrim(full_name) <> ''),
    object_key text NOT NULL UNIQUE CHECK (btrim(object_key) <> '' AND object_key NOT LIKE '%://%'),
    sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
    created_by uuid REFERENCES users(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (certificate_id, revision)
);
CREATE TRIGGER certificate_revisions_append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON certificate_revisions
    FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER certificates_keep_identity BEFORE UPDATE OF id, registration_number, verification_id,
    idempotency_key, enrollment_id, user_id, course_id, issued_at ON certificates
    FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER certificates_keep_history BEFORE DELETE OR TRUNCATE ON certificates
    FOR EACH STATEMENT EXECUTE FUNCTION reject_mutation();
CREATE TRIGGER certificates_revoke_once BEFORE UPDATE OF revoked_at, revoked_by ON certificates
    FOR EACH ROW WHEN (OLD.revoked_at IS NOT NULL) EXECUTE FUNCTION reject_mutation();

CREATE TABLE clients (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid UNIQUE REFERENCES organizations(id),
    manager_id uuid NOT NULL REFERENCES users(id),
    name text NOT NULL CHECK (btrim(name) <> ''),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (id, manager_id)
);
CREATE INDEX clients_manager ON clients (manager_id, created_at DESC);
CREATE TABLE leads (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    manager_id uuid REFERENCES users(id),
    client_id uuid,
    contact_name text NOT NULL CHECK (btrim(contact_name) <> ''),
    email text,
    phone text,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (nullif(btrim(email),'') IS NOT NULL OR nullif(btrim(phone),'') IS NOT NULL),
    CHECK (client_id IS NULL OR manager_id IS NOT NULL),
    FOREIGN KEY (client_id, manager_id) REFERENCES clients(id, manager_id) ON UPDATE CASCADE,
    UNIQUE (id, client_id)
);
CREATE INDEX leads_inbox ON leads (manager_id, created_at DESC);
CREATE INDEX leads_client ON leads (client_id, created_at DESC);
CREATE TABLE lead_partners (
    lead_id uuid NOT NULL REFERENCES leads(id),
    partner_id uuid NOT NULL REFERENCES users(id),
    granted_by uuid NOT NULL REFERENCES users(id),
    granted_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz CHECK (revoked_at >= granted_at),
    PRIMARY KEY (lead_id, partner_id)
);
CREATE INDEX lead_partners_active ON lead_partners (partner_id, lead_id) WHERE revoked_at IS NULL;
CREATE TABLE deals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id uuid NOT NULL REFERENCES clients(id),
    lead_id uuid,
    course_id uuid REFERENCES courses(id),
    stage text NOT NULL DEFAULT 'new' CHECK (stage IN ('new','contacted','qualified','proposal_ready',
        'proposal_sent','negotiation','contract','payment','trained','repeat','lost')),
    participants integer CHECK (participants > 0),
    amount_minor bigint CHECK (amount_minor >= 0),
    currency text NOT NULL DEFAULT 'KZT' CHECK (currency ~ '^[A-Z]{3}$'),
    reminder_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (lead_id, client_id) REFERENCES leads(id, client_id)
);
CREATE INDEX deals_client ON deals (client_id, created_at DESC);
CREATE INDEX deals_pipeline ON deals (stage, reminder_at);

COMMIT;
