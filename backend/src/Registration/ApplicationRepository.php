<?php

declare(strict_types=1);

namespace KomunidadKo\Registration;

use PDO;

final class ApplicationRepository
{
    public function __construct(private PDO $pdo)
    {
    }

    public function statusCounts(): array
    {
        $counts = [
            'pending' => 0,
            'under_review' => 0,
            'approved' => 0,
            'rejected' => 0,
        ];
        $rows = $this->pdo->query(
            'SELECT status, COUNT(*) AS total
             FROM subdivision_applications
             GROUP BY status'
        )->fetchAll();

        foreach ($rows as $row) {
            $counts[$row['status']] = (int) $row['total'];
        }

        return $counts;
    }

    public function list(?string $status, string $search): array
    {
        $conditions = [];
        $parameters = [];

        if ($status !== null) {
            $conditions[] = 'a.status = :status';
            $parameters['status'] = $status;
        }
        if ($search !== '') {
            $conditions[] = '(a.reference_code ILIKE :search OR a.subdivision_name ILIKE :search OR a.applicant_name ILIKE :search OR a.city_province ILIKE :search)';
            $parameters['search'] = '%' . $search . '%';
        }

        $where = $conditions === [] ? '' : 'WHERE ' . implode(' AND ', $conditions);
        $statement = $this->pdo->prepare(
            "SELECT a.id, a.reference_code, a.subdivision_name, a.city_province,
                    a.applicant_name, a.applicant_email, a.request_type, a.status,
                    a.submitted_at, a.tenant_id, t.name AS tenant_name
             FROM subdivision_applications a
             LEFT JOIN tenants t ON t.id = a.tenant_id
             {$where}
             ORDER BY a.submitted_at DESC, a.id DESC
             LIMIT 100"
        );
        $statement->execute($parameters);

        return $statement->fetchAll();
    }

    public function find(int $id): ?array
    {
        $statement = $this->pdo->prepare(
            'SELECT a.*, t.name AS tenant_name, t.slug AS tenant_slug,
                    u.name AS reviewer_name
             FROM subdivision_applications a
             LEFT JOIN tenants t ON t.id = a.tenant_id
             LEFT JOIN users u ON u.id = a.reviewer_user_id
             WHERE a.id = :id'
        );
        $statement->execute(['id' => $id]);
        $application = $statement->fetch();

        if (!is_array($application)) {
            return null;
        }

        $application['module_keys'] = $this->selectedModuleKeys($id);
        $application['events'] = $this->eventsFor($id);
        return $application;
    }

    public function modules(): array
    {
        return $this->pdo->query(
            'SELECT module_key, name, category, is_core
             FROM hoa_modules
             ORDER BY is_core DESC, category, name'
        )->fetchAll();
    }

    public function optionalModuleKeys(array $moduleKeys): array
    {
        $moduleKeys = array_values(array_unique(array_filter($moduleKeys, 'is_string')));
        if ($moduleKeys === []) {
            return [];
        }

        $placeholders = [];
        $parameters = [];
        foreach ($moduleKeys as $index => $key) {
            $placeholder = 'module_' . $index;
            $placeholders[] = ':' . $placeholder;
            $parameters[$placeholder] = $key;
        }

        $statement = $this->pdo->prepare(
            'SELECT module_key FROM hoa_modules
             WHERE is_core = FALSE AND module_key IN (' . implode(', ', $placeholders) . ')'
        );
        $statement->execute($parameters);
        $validKeys = $statement->fetchAll(PDO::FETCH_COLUMN);
        sort($validKeys);
        $requestedKeys = $moduleKeys;
        sort($requestedKeys);

        if ($validKeys !== $requestedKeys) {
            throw new \InvalidArgumentException('Choose optional modules from the available list.');
        }

        return $validKeys;
    }

    public function create(array $data, array $moduleKeys, int $actorId): int
    {
        $statement = $this->pdo->prepare(
            'INSERT INTO subdivision_applications (
                reference_code, subdivision_name, address, city_province,
                public_description, applicant_name, applicant_email, applicant_phone,
                applicant_role, request_type, evidence_notes, created_at, updated_at
             ) VALUES (
                :reference_code, :subdivision_name, :address, :city_province,
                :public_description, :applicant_name, :applicant_email, :applicant_phone,
                :applicant_role, :request_type, :evidence_notes, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
             )
             RETURNING id'
        );
        $statement->execute($data);
        $applicationId = (int) $statement->fetchColumn();

        $this->replaceModuleSelection($applicationId, $moduleKeys);
        $this->recordEvent($applicationId, $actorId, 'created', null, 'pending', null);

        return $applicationId;
    }

    public function updateStatus(
        int $id,
        string $status,
        string $notes,
        int $reviewerId,
        bool $reviewed
    ): void {
        $statement = $this->pdo->prepare(
            'UPDATE subdivision_applications
             SET status = :status,
                 admin_notes = :notes,
                 reviewer_user_id = :reviewer_id,
                 reviewed_at = CASE WHEN :reviewed THEN CURRENT_TIMESTAMP ELSE reviewed_at END,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = :id'
        );
        $statement->execute([
            'status' => $status,
            'notes' => $notes !== '' ? $notes : null,
            'reviewer_id' => $reviewerId,
            'reviewed' => $reviewed,
            'id' => $id,
        ]);
    }

    public function replaceModuleSelection(int $applicationId, array $moduleKeys): void
    {
        $delete = $this->pdo->prepare(
            'DELETE FROM subdivision_application_modules WHERE application_id = :id'
        );
        $delete->execute(['id' => $applicationId]);

        $insert = $this->pdo->prepare(
            'INSERT INTO subdivision_application_modules (application_id, module_key)
             VALUES (:application_id, :module_key)'
        );
        foreach ($moduleKeys as $moduleKey) {
            $insert->execute([
                'application_id' => $applicationId,
                'module_key' => $moduleKey,
            ]);
        }
    }

    public function recordEvent(
        int $applicationId,
        int $actorId,
        string $eventType,
        ?string $previousStatus,
        string $newStatus,
        ?string $notes
    ): void {
        $statement = $this->pdo->prepare(
            'INSERT INTO subdivision_application_events (
                application_id, actor_user_id, event_type, previous_status, new_status, notes
             ) VALUES (
                :application_id, :actor_user_id, :event_type, :previous_status, :new_status, :notes
             )'
        );
        $statement->execute([
            'application_id' => $applicationId,
            'actor_user_id' => $actorId,
            'event_type' => $eventType,
            'previous_status' => $previousStatus,
            'new_status' => $newStatus,
            'notes' => $notes,
        ]);
    }

    public function selectedModuleKeys(int $applicationId): array
    {
        $statement = $this->pdo->prepare(
            'SELECT module_key FROM subdivision_application_modules
             WHERE application_id = :id ORDER BY module_key'
        );
        $statement->execute(['id' => $applicationId]);
        return $statement->fetchAll(PDO::FETCH_COLUMN);
    }

    private function eventsFor(int $applicationId): array
    {
        $statement = $this->pdo->prepare(
            'SELECT e.event_type, e.previous_status, e.new_status, e.notes, e.created_at, u.name AS actor_name
             FROM subdivision_application_events e
             JOIN users u ON u.id = e.actor_user_id
             WHERE e.application_id = :id
             ORDER BY e.created_at DESC, e.id DESC'
        );
        $statement->execute(['id' => $applicationId]);
        return $statement->fetchAll();
    }
}
