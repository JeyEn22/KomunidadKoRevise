<?php

declare(strict_types=1);

namespace KomunidadKo\Registration;

use InvalidArgumentException;
use PDO;
use RuntimeException;

final class ApplicationService
{
    private const APPLICANT_ROLES = [
        'owner',
        'hoa_officer',
        'developer',
        'property_manager',
        'authorized_representative',
    ];

    private const REQUEST_TYPES = ['listing_only', 'hoa_management'];

    public function __construct(
        private PDO $pdo,
        private ApplicationRepository $applications
    ) {
    }

    public function create(array $input, int $actorId): int
    {
        $data = $this->validateApplication($input);
        $moduleKeys = $this->applications->optionalModuleKeys(
            is_array($input['module_keys'] ?? null) ? $input['module_keys'] : []
        );

        $this->pdo->beginTransaction();
        try {
            $data['reference_code'] = $this->newReferenceCode();
            $applicationId = $this->applications->create($data, $moduleKeys, $actorId);
            $this->pdo->commit();
        } catch (\Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $exception;
        }

        return $applicationId;
    }

    public function review(
        int $applicationId,
        string $nextStatus,
        string $notes,
        array $moduleKeys,
        int $reviewerId
    ): void {
        if (!in_array($nextStatus, ['under_review', 'approved', 'rejected'], true)) {
            throw new InvalidArgumentException('Choose a valid review decision.');
        }
        if ($nextStatus === 'rejected' && trim($notes) === '') {
            throw new InvalidArgumentException('Add a reason before rejecting an application.');
        }

        $moduleKeys = $this->applications->optionalModuleKeys($moduleKeys);
        $this->pdo->beginTransaction();
        try {
            $application = $this->applications->find($applicationId);
            if ($application === null) {
                throw new InvalidArgumentException('Application not found.');
            }
            if (in_array($application['status'], ['approved', 'rejected'], true)) {
                throw new InvalidArgumentException('This application has already been decided.');
            }

            $previousStatus = $application['status'];
            $this->applications->replaceModuleSelection($applicationId, $moduleKeys);

            $tenantId = null;
            if ($nextStatus === 'approved') {
                $tenantId = $this->createTenant($application, $moduleKeys);
            }

            $this->applications->updateStatus(
                $applicationId,
                $nextStatus,
                trim($notes),
                $reviewerId,
                $nextStatus !== 'under_review'
            );
            if ($tenantId !== null) {
                $statement = $this->pdo->prepare(
                    'UPDATE subdivision_applications SET tenant_id = :tenant_id WHERE id = :id'
                );
                $statement->execute(['tenant_id' => $tenantId, 'id' => $applicationId]);
            }

            $eventType = $nextStatus === 'under_review' ? 'review_started' : $nextStatus;
            $this->applications->recordEvent(
                $applicationId,
                $reviewerId,
                $eventType,
                $previousStatus,
                $nextStatus,
                trim($notes) !== '' ? trim($notes) : null
            );
            $this->pdo->commit();
        } catch (\Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $exception;
        }
    }

    private function validateApplication(array $input): array
    {
        $data = [
            'subdivision_name' => $this->requiredText($input, 'subdivision_name', 255),
            'address' => $this->requiredText($input, 'address', 2000),
            'city_province' => $this->requiredText($input, 'city_province', 255),
            'public_description' => $this->optionalText($input, 'public_description', 3000),
            'applicant_name' => $this->requiredText($input, 'applicant_name', 255),
            'applicant_email' => strtolower($this->requiredText($input, 'applicant_email', 255)),
            'applicant_phone' => $this->requiredText($input, 'applicant_phone', 64),
            'applicant_role' => $this->requiredText($input, 'applicant_role', 64),
            'request_type' => $this->requiredText($input, 'request_type', 32),
            'evidence_notes' => $this->optionalText($input, 'evidence_notes', 3000),
        ];

        if (!filter_var($data['applicant_email'], FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException('Enter a valid applicant email address.');
        }
        if (!in_array($data['applicant_role'], self::APPLICANT_ROLES, true)) {
            throw new InvalidArgumentException('Choose a valid applicant role.');
        }
        if (!in_array($data['request_type'], self::REQUEST_TYPES, true)) {
            throw new InvalidArgumentException('Choose a valid request type.');
        }

        return $data;
    }

    private function requiredText(array $input, string $key, int $maxLength): string
    {
        $value = trim((string) ($input[$key] ?? ''));
        if ($value === '' || mb_strlen($value) > $maxLength) {
            throw new InvalidArgumentException('Complete all required fields within their allowed length.');
        }

        return $value;
    }

    private function optionalText(array $input, string $key, int $maxLength): ?string
    {
        $value = trim((string) ($input[$key] ?? ''));
        if (mb_strlen($value) > $maxLength) {
            throw new InvalidArgumentException('A text field exceeds its allowed length.');
        }

        return $value === '' ? null : $value;
    }

    private function createTenant(array $application, array $moduleKeys): int
    {
        $slug = $this->uniqueSlug($application['subdivision_name']);
        $code = $this->newTenantCode();
        $statement = $this->pdo->prepare(
            "INSERT INTO tenants (
                name, slug, code, address, city_province, timezone, status,
                created_at, updated_at
             ) VALUES (
                :name, :slug, :code, :address, :city_province, 'Asia/Manila', 'onboarding',
                CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
             )
             RETURNING id"
        );
        $statement->execute([
            'name' => $application['subdivision_name'],
            'slug' => $slug,
            'code' => $code,
            'address' => $application['address'],
            'city_province' => $application['city_province'],
        ]);
        $tenantId = (int) $statement->fetchColumn();

        $moduleKeys = array_values(array_unique(array_merge(
            $this->coreModuleKeys(),
            $moduleKeys
        )));
        $insertModule = $this->pdo->prepare(
            'INSERT INTO tenant_modules (tenant_id, module_key, is_enabled, created_at, updated_at)
             VALUES (:tenant_id, :module_key, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)'
        );
        foreach ($moduleKeys as $moduleKey) {
            $insertModule->execute([
                'tenant_id' => $tenantId,
                'module_key' => $moduleKey,
            ]);
        }

        return $tenantId;
    }

    private function coreModuleKeys(): array
    {
        $keys = $this->pdo->query(
            'SELECT module_key FROM hoa_modules WHERE is_core = TRUE ORDER BY module_key'
        )->fetchAll(PDO::FETCH_COLUMN);
        if ($keys === []) {
            throw new RuntimeException('No core modules are configured.');
        }

        return $keys;
    }

    private function uniqueSlug(string $name): string
    {
        $base = strtolower($name);
        $base = preg_replace('/[^a-z0-9]+/', '-', $base) ?? '';
        $base = trim($base, '-');
        if ($base === '') {
            $base = 'community';
        }

        $slug = substr($base, 0, 200);
        $exists = $this->pdo->prepare('SELECT 1 FROM tenants WHERE slug = :slug');
        $exists->execute(['slug' => $slug]);
        if ($exists->fetchColumn() !== false) {
            $slug = substr($base, 0, 185) . '-' . bin2hex(random_bytes(6));
        }

        return $slug;
    }

    private function newReferenceCode(): string
    {
        return 'APP-' . gmdate('ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
    }

    private function newTenantCode(): string
    {
        return 'KK-' . strtoupper(bin2hex(random_bytes(6)));
    }
}
