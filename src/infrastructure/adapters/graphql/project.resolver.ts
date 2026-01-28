import { Resolver, Mutation, Query, Args, Field, InputType, ObjectType } from '@nestjs/graphql';
import { Inject } from '@nestjs/common';
import { Project, ProjectStatus } from '../../../domain/entities/Project';
import { ValidateProjectUseCase } from '../../../application/use-cases/ValidateProjectUseCase';
import GraphQLJSON from 'graphql-type-json';

/**
 * GraphQL Input Types
 * These are DTOs (Data Transfer Objects) that live in the Infrastructure layer
 */

@InputType()
class RuleInput {
    @Field()
    field: string;

    @Field()
    operator: string;

    @Field()
    threshold: number;

    @Field()
    severity: string;

    @Field()
    message: string;
}

@InputType()
class RuleSetInput {
    @Field()
    name: string;

    @Field()
    description: string;

    @Field(() => [RuleInput])
    rules: RuleInput[];
}

@InputType()
class ProjectInput {
    @Field()
    id: string;

    @Field()
    name: string;

    @Field(() => GraphQLJSON)
    metadata: Record<string, any>;

    @Field({ nullable: true })
    status?: string;
}

/**
 * GraphQL Output Type
 */
@ObjectType()
class ValidationResult {
    @Field()
    success: boolean;

    @Field()
    decision: string;

    @Field()
    reason: string;

    @Field()
    auditLogId: string;

    @Field()
    failedRulesCount: number;

    @Field()
    passedRulesCount: number;
}

/**
 * Infrastructure Adapter: GraphQL Resolver
 * 
 * This is an ADAPTER in Hexagonal Architecture.
 * It translates external GraphQL requests into domain operations.
 * 
 * Layer Interaction:
 * GraphQL Request → Resolver (Infrastructure) → Use Case (Application) → Domain
 * 
 * Benefits:
 * - Domain core is completely unaware of GraphQL
 * - Can easily swap GraphQL for REST, gRPC, etc.
 * - Testing domain logic doesn't require GraphQL setup
 */
@Resolver()
export class ProjectResolver {
    constructor(
        @Inject('ValidateProjectUseCase')
        private readonly validateProjectUseCase: ValidateProjectUseCase,
    ) { }

    /**
     * GraphQL Query: Health Check
     * GraphQL requires at least one Query type
     */
    @Query(() => String, { name: 'health' })
    async health(): Promise<string> {
        return 'Eco-Compliance Audit Engine is running';
    }

    /**
     * GraphQL Mutation: Validate a project against ESG rules
       * 
       * Example Query:
       * mutation {
       *   validateProject(
       *     projectInput: {
       *       id: "proj_123"
       *       name: "Green Energy Initiative"
       *       metadata: {
       *         co2: 450
       *         water_usage: 1000
       *         renewable_energy_percentage: 85
       *       }
       *     }
       *     ruleSet: {
       *       name: "ESG Standard v1.0"
       *       description: "Basic ESG compliance rules"
       *       rules: [
       *         {
       *           field: "co2"
       *           operator: "lte"
       *           threshold: 500
       *           severity: "critical"
       *           message: "CO2 emissions must be <= 500kg"
       *         }
       *       ]
       *     }
       *     user: "john.doe@company.com"
       *   ) {
       *     success
       *     decision
       *     reason
       *     auditLogId
       *     failedRulesCount
       *     passedRulesCount
       *   }
       * }
       */
    @Mutation(() => ValidationResult, { name: 'validateProject' })
    async validateProject(
        @Args('projectInput') projectInput: ProjectInput,
        @Args('ruleSet') ruleSet: RuleSetInput,
        @Args('user') user: string,
    ): Promise<ValidationResult> {
        // Step 1: Transform DTO to Domain Entity
        const project = new Project(
            projectInput.id,
            projectInput.name,
            projectInput.metadata,
            (projectInput.status as ProjectStatus) || ProjectStatus.DRAFT,
        );

        // Step 2: Convert GraphQL Input to Domain RuleSet
        const domainRuleSet = {
            name: ruleSet.name,
            description: ruleSet.description,
            rules: ruleSet.rules.map(rule => ({
                field: rule.field,
                operator: rule.operator as 'lte' | 'gte' | 'eq',
                threshold: rule.threshold,
                severity: rule.severity as 'critical' | 'warning',
                message: rule.message,
            })),
        };

        // Step 3: Execute Use Case (Application Layer)
        const result = await this.validateProjectUseCase.execute({
            project,
            ruleSet: domainRuleSet,
            user,
        });

        // Step 4: Transform Domain Result to DTO
        return {
            success: result.success,
            decision: result.decision,
            reason: result.reason,
            auditLogId: result.auditLogId,
            failedRulesCount: result.complianceResult.failedRules.length,
            passedRulesCount: result.complianceResult.passedRules.length,
        };
    }
}

/**
 * NestJS Module Configuration
 * Wire up dependencies following Dependency Injection principle
 */
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { IAuditRepository } from '../../../domain/ports/AuditRepository.interface';
import { RuleEngine } from '../../../domain/logic/RuleEngine';

/**
 * Note: You'll need to create a concrete implementation of IAuditRepository
 * For example: InMemoryAuditRepository or PostgresAuditRepository
 */
class InMemoryAuditRepository implements IAuditRepository {
    private auditLogs: any[] = [];

    async save(auditLog: any): Promise<any> {
        this.auditLogs.push(auditLog);
        return auditLog;
    }

    async findById(id: string): Promise<any> {
        return this.auditLogs.find((log) => log.id === id) || null;
    }

    async findByProjectId(projectId: string): Promise<any[]> {
        return this.auditLogs.filter((log) => log.projectId === projectId);
    }

    async findByDateRange(startDate: Date, endDate: Date): Promise<any[]> {
        return this.auditLogs.filter(
            (log) => log.timestamp >= startDate && log.timestamp <= endDate,
        );
    }

    async findAll(limit?: number, offset?: number): Promise<any[]> {
        let results = [...this.auditLogs];
        if (offset) results = results.slice(offset);
        if (limit) results = results.slice(0, limit);
        return results;
    }

    async countByProjectId(projectId: string): Promise<number> {
        return this.auditLogs.filter((log) => log.projectId === projectId).length;
    }
}

@Module({
    imports: [
        GraphQLModule.forRoot<ApolloDriverConfig>({
            driver: ApolloDriver,
            autoSchemaFile: true, // Auto-generate schema from TypeScript
            playground: true, // Enable GraphQL Playground
        }),
    ],
    providers: [
        ProjectResolver,
        {
            provide: 'IAuditRepository',
            useClass: InMemoryAuditRepository, // Swap this with real DB implementation
        },
        {
            provide: RuleEngine,
            useClass: RuleEngine,
        },
        {
            provide: 'ValidateProjectUseCase',
            useFactory: (
                auditRepository: IAuditRepository,
                ruleEngine: RuleEngine,
            ) => {
                return new ValidateProjectUseCase(auditRepository, ruleEngine);
            },
            inject: ['IAuditRepository', RuleEngine],
        },
    ],
})
export class ProjectModule { }
