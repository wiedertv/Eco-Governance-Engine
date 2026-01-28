import { Project, ProjectStatus } from '../../domain/entities/Project';
import { AuditLog, AuditDecision } from '../../domain/entities/AuditLog';
import { IAuditRepository } from '../../domain/ports/AuditRepository.interface';
import { RuleEngine, RuleSet, ComplianceResult } from '../../domain/logic/RuleEngine';

/**
 * Application Use Case: Validate Project
 * 
 * This represents the APPLICATION LAYER in Hexagonal Architecture.
 * It orchestrates the domain logic but doesn't contain business rules itself.
 * 
 * Responsibilities:
 * - Coordinate between Domain Services and Repositories
 * - Handle transaction boundaries
 * - Convert domain results to application-level DTOs if needed
 * 
 * Design Pattern: Use Case / Interactor Pattern
 */
export interface ValidateProjectInput {
    project: Project;
    ruleSet: RuleSet;
    user: string; // User performing the validation
}

export interface ValidateProjectOutput {
    success: boolean;
    decision: AuditDecision;
    reason: string;
    auditLogId: string;
    complianceResult: ComplianceResult;
}

export class ValidateProjectUseCase {
    constructor(
        private readonly auditRepository: IAuditRepository,
        private readonly ruleEngine: RuleEngine,
    ) { }

    /**
     * Execute the validation use case
     * 
     * Flow:
     * 1. Validate input
     * 2. Use RuleEngine to evaluate compliance
     * 3. Create audit log
     * 4. Persist audit log via repository port
     * 5. Update project status based on result
     * 6. Return result
     */
    async execute(input: ValidateProjectInput): Promise<ValidateProjectOutput> {
        const { project, ruleSet, user } = input;

        // Step 1: Validate input
        if (!project.isValid()) {
            throw new Error('Invalid project: missing required fields');
        }

        if (!ruleSet.rules || ruleSet.rules.length === 0) {
            throw new Error('Invalid rule set: no rules defined');
        }

        // Step 2: Evaluate compliance using RuleEngine (Domain Service)
        const complianceResult = this.ruleEngine.evaluate(project, ruleSet);

        // Step 3: Create immutable audit log
        const auditLog = AuditLog.create(
            this.generateAuditId(),
            project.id,
            complianceResult.decision,
            ruleSet.name,
            complianceResult.reason,
            user,
            {
                failedRules: complianceResult.failedRules.length,
                passedRules: complianceResult.passedRules.length,
                ruleSetName: ruleSet.name,
            },
        );

        // Step 4: Persist audit log via repository (Infrastructure abstraction)
        const savedAuditLog = await this.auditRepository.save(auditLog);

        // Step 5: Update project status based on compliance result
        this.updateProjectStatus(project, complianceResult.decision);

        // Step 6: Return result
        return {
            success: complianceResult.decision !== AuditDecision.FAIL,
            decision: complianceResult.decision,
            reason: complianceResult.reason,
            auditLogId: savedAuditLog.id,
            complianceResult,
        };
    }

    /**
     * Update project status based on audit decision
     * This is domain logic but orchestrated by the use case
     */
    private updateProjectStatus(
        project: Project,
        decision: AuditDecision,
    ): void {
        switch (decision) {
            case AuditDecision.PASS:
                project.updateStatus(ProjectStatus.APPROVED);
                break;
            case AuditDecision.CONDITIONAL_PASS:
                project.updateStatus(ProjectStatus.UNDER_REVIEW);
                break;
            case AuditDecision.FAIL:
                project.updateStatus(ProjectStatus.REJECTED);
                break;
        }
    }

    /**
     * Generate a unique audit ID
     * In production, use UUID library or delegate to repository
     */
    private generateAuditId(): string {
        return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
