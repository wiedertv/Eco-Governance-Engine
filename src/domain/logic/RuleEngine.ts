import { Project } from '../entities/Project';
import { AuditDecision } from '../entities/AuditLog';

/**
 * Rule Definition Structure
 * Rules are stored as JSON and can be dynamically loaded
 */
export interface Rule {
    field: string; // The metadata field to check (e.g., "co2", "water_usage")
    operator: 'lte' | 'gte' | 'eq' | 'lt' | 'gt' | 'ne'; // Comparison operator
    threshold: number | string; // The value to compare against
    severity: 'critical' | 'warning' | 'info'; // Rule severity level
    message: string; // Human-readable explanation
}

export interface RuleSet {
    name: string;
    description: string;
    rules: Rule[];
    requireAllPass?: boolean; // If true, all rules must pass; if false, any failure fails the audit
}

export interface ComplianceResult {
    decision: AuditDecision;
    reason: string;
    failedRules: Array<{
        rule: Rule;
        actualValue: any;
        expectedValue: any;
    }>;
    passedRules: Array<{
        rule: Rule;
        actualValue: any;
    }>;
    ruleSetName: string;
}

/**
 * Domain Service: RuleEngine
 * 
 * This is the CORE BUSINESS LOGIC of the compliance platform.
 * It evaluates projects against dynamic ESG rules using the Strategy Pattern.
 * 
 * Design Principles:
 * - Strategy Pattern: Rules are pluggable and can be changed at runtime
 * - Single Responsibility: Only concerns itself with rule evaluation
 * - Open/Closed: New operators can be added without modifying existing code
 */
export class RuleEngine {
    /**
     * Evaluate a project against a rule set
     * @param project The project to validate
     * @param ruleSet The set of rules to apply
     * @returns Compliance result with pass/fail decision and detailed reasons
     */
    evaluate(project: Project, ruleSet: RuleSet): ComplianceResult {
        const failedRules: ComplianceResult['failedRules'] = [];
        const passedRules: ComplianceResult['passedRules'] = [];

        // Evaluate each rule
        for (const rule of ruleSet.rules) {
            const actualValue = project.getMetadataField(rule.field);
            const evaluationResult = this.evaluateRule(
                actualValue,
                rule.operator,
                rule.threshold,
            );

            if (!evaluationResult) {
                failedRules.push({
                    rule,
                    actualValue,
                    expectedValue: rule.threshold,
                });
            } else {
                passedRules.push({
                    rule,
                    actualValue,
                });
            }
        }

        // Determine overall decision
        const decision = this.determineDecision(
            failedRules,
            passedRules,
            ruleSet.requireAllPass ?? true,
        );

        // Generate human-readable reason
        const reason = this.generateReason(
            decision,
            failedRules,
            passedRules,
            ruleSet,
        );

        return {
            decision,
            reason,
            failedRules,
            passedRules,
            ruleSetName: ruleSet.name,
        };
    }

    /**
     * Evaluate a single rule using the specified operator
     */
    private evaluateRule(
        actualValue: any,
        operator: Rule['operator'],
        threshold: number | string,
    ): boolean {
        // Handle missing values
        if (actualValue === undefined || actualValue === null) {
            return false;
        }

        // Convert to numbers if both are numeric
        const numericActual = Number(actualValue);
        const numericThreshold = Number(threshold);

        switch (operator) {
            case 'lte': // Less than or equal
                return numericActual <= numericThreshold;
            case 'gte': // Greater than or equal
                return numericActual >= numericThreshold;
            case 'eq': // Equal
                return actualValue === threshold;
            case 'lt': // Less than
                return numericActual < numericThreshold;
            case 'gt': // Greater than
                return numericActual > numericThreshold;
            case 'ne': // Not equal
                return actualValue !== threshold;
            default:
                throw new Error(`Unknown operator: ${operator}`);
        }
    }

    /**
     * Determine the overall compliance decision
     */
    private determineDecision(
        failedRules: ComplianceResult['failedRules'],
        passedRules: ComplianceResult['passedRules'],
        requireAllPass: boolean,
    ): AuditDecision {
        if (failedRules.length === 0) {
            return AuditDecision.PASS;
        }

        // Check if any critical rules failed
        const criticalFailures = failedRules.filter(
            (f) => f.rule.severity === 'critical',
        );

        if (criticalFailures.length > 0) {
            return AuditDecision.FAIL;
        }

        // If only warnings failed and we don't require all to pass
        if (!requireAllPass && passedRules.length > 0) {
            return AuditDecision.CONDITIONAL_PASS;
        }

        return AuditDecision.FAIL;
    }

    /**
     * Generate a human-readable explanation of the result
     */
    private generateReason(
        decision: AuditDecision,
        failedRules: ComplianceResult['failedRules'],
        passedRules: ComplianceResult['passedRules'],
        ruleSet: RuleSet,
    ): string {
        if (decision === AuditDecision.PASS) {
            return `All ${passedRules.length} rule(s) in "${ruleSet.name}" passed successfully.`;
        }

        const failureMessages = failedRules.map((f) => {
            return `${f.rule.message} (Expected: ${f.rule.field} ${f.rule.operator} ${f.expectedValue}, Actual: ${f.actualValue})`;
        });

        if (decision === AuditDecision.FAIL) {
            return `Failed ${failedRules.length} rule(s): ${failureMessages.join('; ')}`;
        }

        // CONDITIONAL_PASS
        return `Passed with warnings. ${failedRules.length} non-critical rule(s) failed: ${failureMessages.join('; ')}`;
    }
}
