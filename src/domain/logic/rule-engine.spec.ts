/**
 * COMPONENT 4: Testing (Unit Test)
 * 
 * Unit Tests for RuleEngine Domain Logic
 * 
 * Testing Strategy: Isolated domain logic (no infrastructure dependencies)
 * Framework: Jest
 */

import { RuleEngine, Rule, RuleSet, AuditDecision } from './RuleEngine.simplified';

describe('RuleEngine - Domain Logic', () => {
    let engine: RuleEngine;

    beforeEach(() => {
        // Create a fresh instance for each test
        engine = new RuleEngine();
    });

    /**
     * TEST CASE 1: Critical Rule Failure
     * Should return FAIL when a critical rule is violated
     */
    describe('Critical Rule Violations', () => {
        it('should FAIL if CO2 exceeds critical threshold', () => {
            // Arrange
            const metadata = {
                co2: 600, // Exceeds threshold
                water_usage: 800,
                renewable_energy: 75,
            };

            const ruleset: RuleSet = {
                name: 'ESG Standard v1.0',
                description: 'Environmental compliance rules',
                rules: [
                    {
                        field: 'co2',
                        operator: 'lte',
                        threshold: 500,
                        severity: 'critical',
                        message: 'CO2 emissions must not exceed 500kg',
                    },
                ],
            };

            // Act
            const result = engine.evaluate(metadata, ruleset);

            // Assert
            expect(result.decision).toBe('FAIL');
            expect(result.success).toBe(false);
            expect(result.reason).toContain('Critical rule violation');
            expect(result.reason).toContain('CO2');
            expect(result.failedRules).toHaveLength(1);
            expect(result.failedRules![0].field).toBe('co2');
            expect(result.failedRules![0].actualValue).toBe(600);
            expect(result.failedRules![0].expectedValue).toBe(500);
        });

        it('should FAIL if value is below minimum threshold (gte)', () => {
            // Arrange
            const metadata = {
                renewable_energy: 50, // Below minimum
            };

            const ruleset: RuleSet = {
                name: 'Renewable Energy Policy',
                description: 'Minimum renewable energy usage',
                rules: [
                    {
                        field: 'renewable_energy',
                        operator: 'gte',
                        threshold: 70,
                        severity: 'critical',
                        message: 'Renewable energy must be at least 70%',
                    },
                ],
            };

            // Act
            const result = engine.evaluate(metadata, ruleset);

            // Assert
            expect(result.decision).toBe('FAIL');
            expect(result.success).toBe(false);
            expect(result.failedRules![0].actualValue).toBe(50);
        });

        it('should FAIL if required field is missing', () => {
            // Arrange
            const metadata = {
                water_usage: 800, // CO2 field is missing
            };

            const ruleset: RuleSet = {
                name: 'Missing Field Test',
                description: 'Test missing metadata',
                rules: [
                    {
                        field: 'co2',
                        operator: 'lte',
                        threshold: 500,
                        severity: 'critical',
                        message: 'CO2 is required',
                    },
                ],
            };

            // Act
            const result = engine.evaluate(metadata, ruleset);

            // Assert
            expect(result.decision).toBe('FAIL');
            expect(result.success).toBe(false);
        });
    });

    /**
     * TEST CASE 2: Successful Validation
     * Should return PASS when all values are within limits
     */
    describe('Successful Validations', () => {
        it('should PASS when all values are within limits', () => {
            // Arrange
            const metadata = {
                co2: 450, // Within limit (≤ 500)
                water_usage: 900, // Within limit (≤ 1000)
                renewable_energy: 80, // Within limit (≥ 70)
                social_impact: 85, // Exactly meets threshold
            };

            const ruleset: RuleSet = {
                name: 'Complete ESG Standard',
                description: 'All ESG compliance checks',
                rules: [
                    {
                        field: 'co2',
                        operator: 'lte',
                        threshold: 500,
                        severity: 'critical',
                        message: 'CO2 emissions too high',
                    },
                    {
                        field: 'water_usage',
                        operator: 'lte',
                        threshold: 1000,
                        severity: 'critical',
                        message: 'Water usage too high',
                    },
                    {
                        field: 'renewable_energy',
                        operator: 'gte',
                        threshold: 70,
                        severity: 'critical',
                        message: 'Renewable energy too low',
                    },
                    {
                        field: 'social_impact',
                        operator: 'eq',
                        threshold: 85,
                        severity: 'critical',
                        message: 'Social impact must be exactly 85',
                    },
                ],
            };

            // Act
            const result = engine.evaluate(metadata, ruleset);

            // Assert
            expect(result.decision).toBe('PASS');
            expect(result.success).toBe(true);
            expect(result.reason).toContain('All 4 rules passed');
            expect(result.failedRules).toBeUndefined();
            expect(result.timestamp).toBeInstanceOf(Date);
        });

        it('should PASS with warnings when only non-critical rules fail', () => {
            // Arrange
            const metadata = {
                co2: 450, // Passes critical rule
                governance_score: 55, // Fails warning rule
            };

            const ruleset: RuleSet = {
                name: 'Mixed Severity Rules',
                description: 'Critical and warning rules',
                rules: [
                    {
                        field: 'co2',
                        operator: 'lte',
                        threshold: 500,
                        severity: 'critical',
                        message: 'CO2 critical threshold',
                    },
                    {
                        field: 'governance_score',
                        operator: 'gte',
                        threshold: 60,
                        severity: 'warning',
                        message: 'Governance score below recommended',
                    },
                ],
            };

            // Act
            const result = engine.evaluate(metadata, ruleset);

            // Assert
            expect(result.decision).toBe('PASS');
            expect(result.success).toBe(true);
            expect(result.reason).toContain('warning');
            expect(result.failedRules).toHaveLength(1);
            expect(result.failedRules![0].field).toBe('governance_score');
        });

        it('should handle edge case: value exactly at threshold (lte)', () => {
            // Arrange
            const metadata = { co2: 500 }; // Exactly at threshold

            const ruleset: RuleSet = {
                name: 'Edge Case Test',
                description: 'Boundary value',
                rules: [
                    {
                        field: 'co2',
                        operator: 'lte',
                        threshold: 500,
                        severity: 'critical',
                        message: 'CO2 threshold',
                    },
                ],
            };

            // Act
            const result = engine.evaluate(metadata, ruleset);

            // Assert
            expect(result.decision).toBe('PASS');
            expect(result.success).toBe(true);
        });

        it('should handle edge case: value exactly at threshold (gte)', () => {
            // Arrange
            const metadata = { renewable: 70 }; // Exactly at threshold

            const ruleset: RuleSet = {
                name: 'Edge Case Test GTE',
                description: 'Boundary value for gte',
                rules: [
                    {
                        field: 'renewable',
                        operator: 'gte',
                        threshold: 70,
                        severity: 'critical',
                        message: 'Renewable threshold',
                    },
                ],
            };

            // Act
            const result = engine.evaluate(metadata, ruleset);

            // Assert
            expect(result.decision).toBe('PASS');
            expect(result.success).toBe(true);
        });
    });

    /**
     * TEST CASE 3: Multiple Rules Evaluation
     */
    describe('Multiple Rules', () => {
        it('should process all rules and stop at first critical failure', () => {
            // Arrange
            const metadata = {
                co2: 600, // FAIL - critical
                water: 800, // Would pass if evaluated
                renewable: 50, // Would fail if evaluated
            };

            const ruleset: RuleSet = {
                name: 'Multiple Rules',
                description: 'Test multiple rule processing',
                rules: [
                    {
                        field: 'co2',
                        operator: 'lte',
                        threshold: 500,
                        severity: 'critical',
                        message: 'CO2 too high',
                    },
                    {
                        field: 'water',
                        operator: 'lte',
                        threshold: 1000,
                        severity: 'critical',
                        message: 'Water OK',
                    },
                    {
                        field: 'renewable',
                        operator: 'gte',
                        threshold: 70,
                        severity: 'critical',
                        message: 'Renewable too low',
                    },
                ],
            };

            // Act
            const result = engine.evaluate(metadata, ruleset);

            // Assert
            expect(result.decision).toBe('FAIL');
            expect(result.success).toBe(false);
            // Should have failed on first critical rule
            expect(result.failedRules!.length).toBeGreaterThanOrEqual(1);
        });
    });

    /**
     * TEST CASE 4: Operator Coverage
     */
    describe('Operator Coverage', () => {
        it('should correctly evaluate "eq" operator', () => {
            const metadata = { score: 100 };
            const ruleset: RuleSet = {
                name: 'EQ Test',
                description: 'Test equality operator',
                rules: [
                    {
                        field: 'score',
                        operator: 'eq',
                        threshold: 100,
                        severity: 'critical',
                        message: 'Score must be exactly 100',
                    },
                ],
            };

            const result = engine.evaluate(metadata, ruleset);
            expect(result.decision).toBe('PASS');
        });

        it('should fail "eq" operator when values dont match', () => {
            const metadata = { score: 99 };
            const ruleset: RuleSet = {
                name: 'EQ Fail Test',
                description: 'Test equality operator failure',
                rules: [
                    {
                        field: 'score',
                        operator: 'eq',
                        threshold: 100,
                        severity: 'critical',
                        message: 'Score must be exactly 100',
                    },
                ],
            };

            const result = engine.evaluate(metadata, ruleset);
            expect(result.decision).toBe('FAIL');
        });
    });
});
