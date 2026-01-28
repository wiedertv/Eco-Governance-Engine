import { AuditLog } from '../entities/AuditLog';

/**
 * Port: AuditRepository Interface
 * 
 * This is a PORT in Hexagonal Architecture - it defines the contract
 * that any persistence adapter must implement.
 * 
 * The Domain layer defines WHAT it needs, not HOW it's implemented.
 * The Infrastructure layer will provide the ADAPTER that implements this interface.
 * 
 * Benefits:
 * - Domain is isolated from infrastructure concerns
 * - Easy to swap implementations (PostgreSQL, MongoDB, In-Memory, etc.)
 * - Simplified unit testing with mock implementations
 */
export interface IAuditRepository {
    /**
     * Persist a new audit log entry
     * @param auditLog The audit log to save
     * @returns The saved audit log with any generated fields
     */
    save(auditLog: AuditLog): Promise<AuditLog>;

    /**
     * Retrieve an audit log by its unique identifier
     * @param id The audit log ID
     * @returns The audit log or null if not found
     */
    findById(id: string): Promise<AuditLog | null>;

    /**
     * Retrieve all audit logs for a specific project
     * @param projectId The project identifier
     * @returns Array of audit logs ordered by timestamp (newest first)
     */
    findByProjectId(projectId: string): Promise<AuditLog[]>;

    /**
     * Retrieve audit logs within a time range
     * @param startDate Start of the time range
     * @param endDate End of the time range
     * @returns Array of audit logs within the range
     */
    findByDateRange(startDate: Date, endDate: Date): Promise<AuditLog[]>;

    /**
     * Retrieve all audit logs (with pagination support)
     * @param limit Maximum number of records to return
     * @param offset Number of records to skip
     * @returns Array of audit logs
     */
    findAll(limit?: number, offset?: number): Promise<AuditLog[]>;

    /**
     * Count total audit logs for a project
     * @param projectId The project identifier
     * @returns Total count
     */
    countByProjectId(projectId: string): Promise<number>;
}
