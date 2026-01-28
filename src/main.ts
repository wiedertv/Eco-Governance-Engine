/**
 * COMPONENT 3: Documentation (Swagger)
 * 
 * Application Bootstrap with Enterprise-Grade API Documentation
 */

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ProjectModule } from './infrastructure/adapters/graphql/project.resolver';

/**
 * Bootstrap the Enterprise Eco-Compliance Audit Engine
 * 
 * Features:
 * - Swagger/OpenAPI documentation
 * - CORS enabled for SAP BTP multi-origin access
 * - Global validation pipes
 * - API Key authentication simulation
 */
async function bootstrap() {
    const app = await NestFactory.create(ProjectModule);

    // Enable CORS for SAP BTP integration
    // In production, configure specific origins from SAP Launchpad
    app.enableCors({
        origin: '*', // TODO: Replace with specific SAP BTP Launchpad URL
        credentials: true,
    });

    // Global validation pipe for DTOs
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true, // Strip properties that don't have decorators
            transform: true, // Auto-transform payloads to DTO instances
            forbidNonWhitelisted: true, // Throw error if unknown properties sent
        }),
    );

    // Swagger/OpenAPI Configuration
    const config = new DocumentBuilder()
        .setTitle('Eco-Compliance Audit Engine')
        .setDescription(
            `Enterprise ESG Compliance Platform for R&D Project Validation
      
      This API enables automated validation of R&D projects against dynamic ESG (Environmental, Social, Governance) rules.
      
      **Architecture**: Hexagonal Architecture (Ports & Adapters)
      **Target Platform**: SAP BTP Cloud Foundry
      **Authentication**: API Key (Header-based) - simulates SAP XSUAA JWT
      
      **Key Features**:
      - Dynamic rule evaluation with configurable thresholds
      - Immutable audit trail
      - Role-based access control (RBAC)
      - GraphQL + REST endpoints
      
      **For Production SAP BTP**:
      Replace x-user-role with XSUAA JWT token validation.`,
        )
        .setVersion('1.0.0')
        .setContact(
            'Engineering Team',
            'https://github.com/your-org/eco-governance',
            'team@company.com',
        )
        .setLicense('MIT', 'https://opensource.org/licenses/MIT')
        // API Key Authentication (simulating SAP XSUAA)
        .addApiKey(
            {
                type: 'apiKey',
                name: 'x-user-role',
                in: 'header',
                description: `**Role-based access token**
        
        Allowed values: AUDITOR
        
        This simulates SAP BTP XSUAA JWT extraction.
        In production, this would be:
        - Header: Authorization: Bearer <JWT>
        - Validated via @sap/xssec middleware
        - Roles extracted from token scopes`,
            },
            'api-key',
        )
        .addTag('Compliance', 'ESG project validation endpoints')
        .addTag('Audit', 'Audit trail and history')
        .addServer('http://localhost:3000', 'Local Development')
        .addServer('https://eco-compliance-engine.cfapps.sap.hana.ondemand.com', 'SAP BTP Production')
        .build();

    const document = SwaggerModule.createDocument(app, config);

    // Serve Swagger UI at /api/docs
    SwaggerModule.setup('api/docs', app, document, {
        customSiteTitle: 'Eco-Compliance API',
        customfavIcon: 'favicon.ico',
        swaggerOptions: {
            persistAuthorization: true, // Remember API key between page reloads
            tagsSorter: 'alpha',
            operationsSorter: 'alpha',
        },
    });

    // Start server
    const port = process.env.PORT || 3000;
    await app.listen(port);

    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║  🚀 Eco-Compliance Audit Engine - Enterprise Ready       ║');
    console.log('╠════════════════════════════════════════════════════════════╣');
    console.log(`║  🌐 Server:     http://localhost:${port}                     ║`);
    console.log(`║  📚 Swagger:    http://localhost:${port}/api/docs            ║`);
    console.log(`║  📊 GraphQL:    http://localhost:${port}/graphql             ║`);
    console.log('║  🏗️  Architecture: Hexagonal (Ports & Adapters)          ║');
    console.log('║  🔐 Auth:       x-user-role header (AUDITOR)              ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
}

bootstrap();
