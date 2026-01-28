# Enterprise Eco-Compliance Audit Engine

> **A governance platform that validates R&D projects against ESG rules using Hexagonal Architecture**

[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![GraphQL](https://img.shields.io/badge/GraphQL-E10098?style=for-the-badge&logo=graphql&logoColor=white)](https://graphql.org/)

## 🎯 Project Vision

The Enterprise Eco-Compliance Audit Engine is a **Domain-Driven Design (DDD)** platform that validates R&D projects against dynamic ESG (Environmental, Social, Governance) compliance rules. Built with **Hexagonal Architecture** (Ports & Adapters), the system ensures complete isolation of business logic from infrastructure concerns.

---

![Default Architecture](image.png)

## 🏛️ Why Hexagonal Architecture?

### The Problem

Traditional layered architectures tightly couple business logic to frameworks, databases, and external APIs. This creates:

- **Fragile systems** that break when infrastructure changes
- **Untestable code** that requires full framework setup
- **Vendor lock-in** to specific technologies

### Our Solution: Hexagonal Architecture

```mermaid
graph TB
    subgraph "Infrastructure Layer (Adapters)"
        GraphQL[GraphQL Resolver]
        REST[REST API]
        DB[(Database Adapter)]
        ExternalAPI[External ESG APIs]
    end
    
    subgraph "Application Layer (Use Cases)"
        UC1[ValidateProjectUseCase]
        UC2[FetchAuditHistoryUseCase]
    end
    
    subgraph "Domain Layer (Core Business Logic)"
        Entities[Entities: Project, AuditLog]
        Ports[Ports: IAuditRepository]
        Services[Domain Services: RuleEngine]
    end
    
    GraphQL --> UC1
    REST --> UC1
    UC1 --> Services
    UC1 --> Ports
    Ports --> DB
    Services --> Entities
    
    style Domain Layer fill:#4CAF50,stroke:#2E7D32,color:#fff
    style Application Layer fill:#2196F3,stroke:#1565C0,color:#fff
    style Infrastructure Layer fill:#FF9800,stroke:#E65100,color:#fff
```

### Key Benefits

| Principle | Benefit | Implementation |
|-----------|---------|----------------|
| **Dependency Inversion** | Business logic depends on abstractions, not implementations | `IAuditRepository` interface → multiple adapters |
| **Testability** | Test domain logic without databases or frameworks | Mock `IAuditRepository` in unit tests |
| **Technology Agnostic** | Swap GraphQL for REST, PostgreSQL for MongoDB | Change adapters, keep domain intact |
| **Maintainability** | Business rules isolated in one place | All compliance logic in `RuleEngine` |

---

## 📁 Project Structure

```
src/
├── domain/                          # ⚙️ CORE BUSINESS LOGIC (Framework-agnostic)
│   ├── entities/
│   │   ├── Project.ts              # R&D Project entity with ESG metadata
│   │   └── AuditLog.ts             # Immutable audit record (Event Sourcing)
│   ├── ports/
│   │   └── AuditRepository.interface.ts  # Port (Contract for persistence)
│   └── logic/
│       └── RuleEngine.ts           # Dynamic ESG rule evaluation (Strategy Pattern)
│
├── application/                     # 🔄 USE CASES (Orchestration)
│   └── use-cases/
│       └── ValidateProjectUseCase.ts  # Coordinates validation workflow
│
└── infrastructure/                  # 🔌 ADAPTERS (External interfaces)
    └── adapters/
        └── graphql/
            └── project.resolver.ts  # GraphQL API adapter
```

### Layer Responsibilities

```diff
+ Domain Layer (Inner Circle)
  - Contains pure business logic
  - No dependencies on NestJS, GraphQL, or databases
  - Can be tested in isolation

+ Application Layer (Middle Circle)  
  - Orchestrates domain objects
  - Implements use cases
  - Thin layer - no business logic

+ Infrastructure Layer (Outer Circle)
  - Handles I/O (HTTP, Database, External APIs)
  - Implements ports defined by domain
  - Depends on inner layers, never the reverse
```

---

## ⚡ Dynamic Rule Engine

### How It Works

The **Rule Engine** is the heart of the compliance system. It evaluates projects against **JSON-based rule sets** that can be loaded dynamically (from database, files, or external APIs).

#### Example Rule Set

```json
{
  "name": "ESG Standard v2.0",
  "description": "2024 Environmental, Social, Governance Compliance",
  "requireAllPass": true,
  "rules": [
    {
      "field": "co2",
      "operator": "lte",
      "threshold": 500,
      "severity": "critical",
      "message": "CO2 emissions must not exceed 500kg per project cycle"
    },
    {
      "field": "renewable_energy_percentage",
      "operator": "gte",
      "threshold": 70,
      "severity": "critical",
      "message": "Projects must use at least 70% renewable energy"
    },
    {
      "field": "social_impact_score",
      "operator": "gte",
      "threshold": 60,
      "severity": "warning",
      "message": "Social impact score should be above 60"
    }
  ]
}
```

#### Supported Operators

| Operator | Description | Example |
|----------|-------------|---------|
| `lte` | Less than or equal | `co2 <= 500` |
| `gte` | Greater than or equal | `renewable_energy >= 70` |
| `eq` | Equal to | `status == "ACTIVE"` |
| `lt` | Less than | `water_usage < 1000` |
| `gt` | Greater than | `governance_score > 80` |
| `ne` | Not equal | `risk_level != "HIGH"` |

#### Severity Levels

```typescript
'critical'  → Immediate failure (FAIL)
'warning'   → Conditional pass (CONDITIONAL_PASS)
'info'      → Logged but doesn't affect decision
```

### Strategy Pattern Implementation

The Rule Engine uses the **Strategy Pattern** to allow pluggable rule evaluation:

```typescript
// Each operator is a strategy
private evaluateRule(actualValue: any, operator: string, threshold: any): boolean {
  switch (operator) {
    case 'lte': return actualValue <= threshold;
    case 'gte': return actualValue >= threshold;
    // ... other strategies
  }
}
```

**Adding new operators** requires only modifying the `RuleEngine` class, not the entire system (Open/Closed Principle).

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- pnpm 8+ (Install globally: `npm install -g pnpm`)
- NestJS CLI (Install globally: `npm install -g @nestjs/cli`)

### Installation

```bash
# Install dependencies with pnpm
pnpm install

# Start development server
pnpm start:dev
```

The server will start on `http://localhost:3000` with GraphQL Playground at `/graphql`.

### Example GraphQL Mutation

```graphql
mutation ValidateProject {
  validateProject(
    projectInput: {
      id: "proj_solar_2024"
      name: "Solar Panel R&D Initiative"
      metadata: {
        co2: 320
        water_usage: 850
        renewable_energy_percentage: 95
        social_impact_score: 78
        governance_score: 82
      }
    }
    ruleSet: {
      name: "ESG Standard v2.0"
      description: "2024 Compliance Rules"
      requireAllPass: true
      rules: [
        {
          field: "co2"
          operator: "lte"
          threshold: 500
          severity: "critical"
          message: "CO2 emissions must be below 500kg"
        }
        {
          field: "renewable_energy_percentage"
          operator: "gte"
          threshold: 70
          severity: "critical"
          message: "Must use 70%+ renewable energy"
        }
      ]
    }
    user: "auditor@company.com"
  ) {
    success
    decision
    reason
    auditLogId
    failedRulesCount
    passedRulesCount
  }
}
```

### Expected Response

```json
{
  "data": {
    "validateProject": {
      "success": true,
      "decision": "PASS",
      "reason": "All 2 rule(s) in \"ESG Standard v2.0\" passed successfully.",
      "auditLogId": "audit_1706389200000_xk7p2q3",
      "failedRulesCount": 0,
      "passedRulesCount": 2
    }
  }
}
```

---

## 🧪 Testing Strategy

### Unit Tests (Domain Layer)

```typescript
// RuleEngine.spec.ts - No framework dependencies!
describe('RuleEngine', () => {
  it('should pass when CO2 is below threshold', () => {
    const project = new Project('p1', 'Test', { co2: 400 }, ProjectStatus.DRAFT);
    const ruleSet = {
      name: 'Test',
      rules: [{ field: 'co2', operator: 'lte', threshold: 500, severity: 'critical', message: 'CO2 check' }]
    };
    
    const result = new RuleEngine().evaluate(project, ruleSet);
    expect(result.decision).toBe(AuditDecision.PASS);
  });
});
```

### Integration Tests (Application Layer)

```typescript
// ValidateProjectUseCase.spec.ts
describe('ValidateProjectUseCase', () => {
  it('should save audit log after validation', async () => {
    const mockRepo = new MockAuditRepository();
    const useCase = new ValidateProjectUseCase(mockRepo, new RuleEngine());
    
    await useCase.execute({ project, ruleSet, user: 'test@test.com' });
    
    expect(mockRepo.logs).toHaveLength(1);
  });
});
```

### Run Tests

```bash
pnpm test              # Run all tests
pnpm test:watch        # Watch mode
pnpm test:cov          # Coverage report
```

---

## 🔧 Extending the System

### Adding a New Persistence Adapter

```typescript
// infrastructure/adapters/persistence/PostgresAuditRepository.ts
import { IAuditRepository } from '../../../domain/ports/AuditRepository.interface';

export class PostgresAuditRepository implements IAuditRepository {
  async save(auditLog: AuditLog): Promise<AuditLog> {
    // PostgreSQL implementation
  }
  // ... implement other methods
}

// Update module configuration
@Module({
  providers: [
    { provide: 'IAuditRepository', useClass: PostgresAuditRepository }
  ]
})
```

### Adding a REST API Adapter

```typescript
// infrastructure/adapters/rest/project.controller.ts
@Controller('projects')
export class ProjectController {
  constructor(private validateUseCase: ValidateProjectUseCase) {}
  
  @Post('validate')
  async validate(@Body() dto: ValidateDto) {
    return this.validateUseCase.execute(dto);
  }
}
```

**Notice:** The domain and application layers remain untouched!

---

## 📊 Architectural Patterns Used

| Pattern | Location | Purpose |
|---------|----------|---------|
| **Hexagonal Architecture** | Entire project | Isolate business logic from infrastructure |
| **Domain-Driven Design** | Domain layer | Model complex business rules |
| **Repository Pattern** | `IAuditRepository` | Abstract data persistence |
| **Strategy Pattern** | `RuleEngine` operators | Pluggable rule evaluation logic |
| **Use Case Pattern** | Application layer | Encapsulate business workflows |
| **Dependency Injection** | NestJS modules | Manage dependencies without tight coupling |
| **Event Sourcing** | `AuditLog` entity | Immutable audit trail |

---

## 🎓 Learning Resources

- [Hexagonal Architecture (Alistair Cockburn)](https://alistair.cockburn.us/hexagonal-architecture/)
- [Domain-Driven Design (Eric Evans)](https://www.domainlanguage.com/ddd/)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Clean Architecture (Robert C. Martin)](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

---

## 📝 License

MIT

---

## 👨‍💼 Solution Architecture Notes

### Design Decisions

1. **Why NestJS?**
   - Native support for modular architecture
   - Excellent TypeScript support
   - Built-in dependency injection
   - GraphQL integration

2. **Why GraphQL over REST?**
   - Flexible queries for audit history
   - Strongly typed schema
   - Single endpoint for all operations
   - Excellent developer experience with Playground

3. **Why Immutable Audit Logs?**
   - Audit trails must be tamper-proof
   - Event Sourcing ensures historical accuracy
   - Compliance with regulatory requirements

4. **Why Strategy Pattern for Rules?**
   - Rules change frequently in ESG domain
   - Allows runtime rule updates
   - Enables A/B testing of rule sets
   - Supports versioned compliance standards

### Future Enhancements

- [ ] Rule versioning system
- [ ] Real-time rule updates via WebSockets
- [ ] Machine learning-based risk scoring
- [ ] Multi-tenant support
- [ ] Blockchain-based audit log immutability
- [ ] Integration with external ESG data providers

---

## 🚧 Production Readiness Roadmap

> **Current Status**: ✅ Proof of Concept - Demonstrates hexagonal architecture patterns  
> **Production Target**: Enterprise-grade SAP BTP deployment for 100+ manufacturing sites

This is a **deliberately simplified PoC** showcasing architectural patterns. Below are the **known gaps** and their production remediation path:

### 🔴 Critical Path (Blocks Production)

#### 1. Data Persistence & Durability

- **Current**: In-memory repository (intentional for portability)
- **Production**: SAP HANA Cloud or PostgreSQL
- **Migration**: Replace `InMemoryAuditRepository` with TypeORM/Prisma adapter
- **Effort**: 2-3 weeks
- **Why Critical**: GDPR/SOX compliance requires immutable audit trails

#### 2. Authentication & Authorization

- **Current**: Simulated RBAC via `x-user-role` header
- **Production**: SAP XSUAA JWT validation
- **Implementation**:

  ```typescript
  @Injectable()
  class XsuaaGuard {
    constructor(private xssec: XssecService) {}
    canActivate(context) {
      const token = this.extractJWT(context);
      return this.xssec.validateToken(token);
    }
  }
  ```

- **Effort**: 3-4 weeks
- **Why Critical**: Zero-day security vulnerability without real auth

#### 3. Input Validation & Sanitization

- **Current**: Basic GraphQL type checking
- **Production**: Full DTO validation with `class-validator`
- **Risk**: NoSQL injection, XSS, DoS attacks
- **Effort**: 1-2 weeks

### 🟡 High Priority (Delays Scalability)

#### 4. Observability Stack

- **Logging**: SAP Application Logging Service (structured JSON logs)
- **Tracing**: OpenTelemetry → SAP Cloud ALM
- **Metrics**: Prometheus `/metrics` endpoint
- **Alerting**: PagerDuty integration on SLO violations
- **Effort**: 2-3 weeks

#### 5. Event-Driven Architecture

- **Current**: Synchronous validation (blocks HTTP response)
- **Production**: Async processing via SAP Event Mesh
  - `ValidationRequested` event → Queue → Worker → `ValidationCompleted`
- **Benefit**: Handles 10,000 concurrent validations/hour
- **Effort**: 4-5 weeks

### 🟢 Nice-to-Have (Enhances Resilience)

#### 6. Caching Strategy

- **Implementation**: Redis for rule sets, GraphQL response caching
- **Impact**: 80% latency reduction for repeated validations

#### 7. Multi-Tenancy

- **SAP BTP Requirement**: Tenant-aware data isolation
- **Implementation**: Tenant discriminator in all database queries

#### 8. CI/CD Pipeline

- **Current**: Manual deployment
- **Target**: GitLab CI → SAP Continuous Integration and Delivery
- **Tests**: Unit (✅), Integration (❌), E2E (❌)

---

### 📊 Production Readiness Timeline

| Phase | Duration | Deliverables |
|-------|----------|-------------|
| **Phase 1: Security Hardening** | 4-5 weeks | XSUAA, Input Validation, Encryption |
| **Phase 2: Data Persistence** | 3-4 weeks | HANA integration, Backup/Restore |
| **Phase 3: Observability** | 2-3 weeks | Logging, Metrics, Tracing |
| **Phase 4: Scalability** | 5-6 weeks | Event Mesh, Caching, Load Testing |
| **Phase 5: Operational Excellence** | 3-4 weeks | CI/CD, Runbooks, On-Call rotation |

**Total Estimated Effort**: **17-22 weeks** (4-5 months) with 2 engineers

---

### 🎯 Why This Architecture Was Chosen

This PoC intentionally **optimizes for learning and portability**:

- ✅ Runs without external dependencies (demo-friendly)
- ✅ Clear architectural boundaries (educational)
- ✅ TypeScript-only (minimal setup)

In production, you **trade portability for resilience**:

- SAP-specific integrations (XSUAA, HANA, Event Mesh)
- Enterprise-grade observability
- Multi-tenant isolation

**This is the journey from "works on my laptop" to "survives Black Friday traffic."**

---

**Built with ❤️ by a Senior Solution Architect**
