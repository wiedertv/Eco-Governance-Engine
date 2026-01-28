/**
 * Domain Entity: AuditLog
 * Immutable record of compliance audit decisions
 * This entity follows the Event Sourcing pattern - once created, it cannot be modified
 */
export enum AuditDecision {
    PASS = 'PASS',
    FAIL = 'FAIL',
    CONDITIONAL_PASS = 'CONDITIONAL_PASS',
}

export class AuditLog {
    private constructor(
        public readonly id: string,
        public readonly projectId: string,
        public readonly timestamp: Date,
        public readonly decision: AuditDecision,
        public readonly ruleApplied: string,
        public readonly reason: string,
        public readonly user: string,
        public readonly metadata?: Record<string, any>,
    ) {
        // Freeze the object to enforce immutability
        Object.freeze(this);
    }

    /**
     * Factory method to create a new audit log entry
     * @param id Unique identifier
     * @param projectId Reference to the audited project
     * @param decision Pass/Fail/Conditional
     * @param ruleApplied Name of the rule that was evaluated
     * @param reason Human-readable explanation
     * @param user User or system that triggered the audit
     * @param metadata Additional contextual data
     */
    static create(
        id: string,
        projectId: string,
        decision: AuditDecision,
        ruleApplied: string,
        reason: string,
        user: string,
        metadata?: Record<string, any>,
    ): AuditLog {
        return new AuditLog(
            id,
            projectId,
            new Date(), // Always use current timestamp
            decision,
            ruleApplied,
            reason,
            user,
            metadata,
        );
    }

    /**
     * Convert to plain object for persistence
     */
    toPlainObject(): Record<string, any> {
        return {
            id: this.id,
            projectId: this.projectId,
            timestamp: this.timestamp,
            decision: this.decision,
            ruleApplied: this.ruleApplied,
            reason: this.reason,
            user: this.user,
            metadata: this.metadata,
        };
    }

    /**
     * Check if the audit was successful
     */
    isPassed(): boolean {
        return this.decision === AuditDecision.PASS;
    }
}
