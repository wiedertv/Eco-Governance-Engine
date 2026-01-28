/**
 * COMPONENT 1: Core Logic (The Brain)
 * 
 * Simplified Rule Engine for Enterprise R&D Prototype
 * This version focuses on production-grade simplicity for SAP BTP deployment
 */

export type AuditDecision = 'PASS' | 'FAIL';

export interface Rule {
    field: string;
    operator: 'lte' | 'gte' | 'eq';
    threshold: number;
    severity: 'critical' | 'warning';
    message: string;
}

export interface RuleSet {
    name: string;
    description: string;
    rules: Rule[];
}

export interface EvaluationResult {
    decision: AuditDecision;
    success: boolean;
    reason: string;
    timestamp: Date;
    failedRules?: Array<{
        field: string;
        actualValue: any;
        expectedValue: any;
        message: string;
    }>;
}

/**
 * RuleEngine - Production-Grade Compliance Validator
 * 
 * Design Pattern: Strategy Pattern for pluggable rule evaluation
 * Architecture: Pure Domain Logic (no infrastructure dependencies)
 * 
 * @example
 * const engine = new RuleEngine();
 * const result = engine.evaluate(
 *   { co2: 450, water: 800 },
 *   { name: 'ESG', rules: [...] }
 * );
 */
export class RuleEngine {
    /**
     * Evaluate project metadata against a rule set
     * 
     * @param metadata - Project metadata (dynamic JSON object)
     * @param ruleset - Set of compliance rules to apply
     * @returns Evaluation result with decision and detailed reason
     */
    evaluate(
        metadata: Record<string, any>,
        ruleset: RuleSet,
    ): EvaluationResult {
        const timestamp = new Date();
        const failedRules: EvaluationResult['failedRules'] = [];

        // Iterate through all rules
        for (const rule of ruleset.rules) {
            const actualValue = metadata[rule.field];
            const passed = this.evaluateSingleRule(actualValue, rule);

            if (!passed) {
                failedRules.push({
                    field: rule.field,
                    actualValue,
                    expectedValue: rule.threshold,
                    message: rule.message,
                });

                // Critical rule failure = immediate FAIL decision
                if (rule.severity === 'critical') {
                    return {
                        decision: 'FAIL',
                        success: false,
                        reason: `Critical rule violation: ${rule.message} (${rule.field}: ${actualValue} vs threshold: ${rule.threshold})`,
                        timestamp,
                        failedRules,
                    };
                }
            }
        }

        // If we reach here, either all passed or only warnings failed
        if (failedRules.length === 0) {
            return {
                decision: 'PASS',
                success: true,
                reason: `All ${ruleset.rules.length} rules passed for ruleset "${ruleset.name}"`,
                timestamp,
            };
        }

        // Only warnings failed
        return {
            decision: 'PASS',
            success: true,
            reason: `Passed with ${failedRules.length} warning(s)`,
            timestamp,
            failedRules,
        };
    }

    /**
     * Evaluate a single rule against an actual value
     * 
     * @private
     */
    private evaluateSingleRule(actualValue: any, rule: Rule): boolean {
        // Handle missing values
        if (actualValue === undefined || actualValue === null) {
            return false;
        }

        const numericActual = Number(actualValue);
        const numericThreshold = Number(rule.threshold);

        switch (rule.operator) {
            case 'lte': // Less than or equal
                return numericActual <= numericThreshold;
            case 'gte': // Greater than or equal
                return numericActual >= numericThreshold;
            case 'eq': // Equal
                return numericActual === numericThreshold;
            default:
                throw new Error(`Unsupported operator: ${rule.operator}`);
        }
    }
}
