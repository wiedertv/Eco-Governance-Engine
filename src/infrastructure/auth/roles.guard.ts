/**
 * COMPONENT 2: Security (RBAC)
 * 
 * Role-Based Access Control Guard for Enterprise Security
 * 
 * This guard simulates SAP BTP XSUAA JWT token extraction.
 * In production, you would:
 * 1. Install @sap/xssec
 * 2. Parse JWT token from Authorization header
 * 3. Extract roles from token.getGrantedScopes()
 * 
 * For this prototype, we use a simple x-user-role header.
 */

import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * RolesGuard - RBAC Implementation
 * 
 * Security Pattern: Guard-based authorization
 * Architecture: Infrastructure layer (protects application/domain)
 * 
 * @example
 * @UseGuards(RolesGuard)
 * @Post('validate')
 * async validateProject() { ... }
 */
@Injectable()
export class RolesGuard implements CanActivate {
    /**
     * Determines if the current user has the required role
     * 
     * SAP BTP Integration Notes:
     * - In production, replace header check with XSUAA JWT validation
     * - Use @sap/xssec middleware to decode token
     * - Extract user roles from token.getGrantedScopes()
     * - Map SAP BTP roles to application roles
     * 
     * Example XSUAA integration:
     * ```typescript
     * const xsenv = require('@sap/xsenv');
     * const xssec = require('@sap/xssec');
     * const token = req.authInfo; // Populated by @sap/xssec middleware
     * const hasRole = token.checkScope('Auditor');
     * ```
     */
    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();

        // Extract role from custom header (simulating SAP XSUAA)
        const userRole = request.headers['x-user-role'];

        // 1. Check if role header exists
        if (!userRole) {
            throw new UnauthorizedException(
                'Access denied: Missing authentication. In production, this would be a JWT token from SAP XSUAA.',
            );
        }

        // 2. Validate role
        // For this prototype, only 'AUDITOR' role can access protected endpoints
        if (userRole !== 'AUDITOR') {
            throw new UnauthorizedException(
                `Access denied: Insufficient privileges. Required role: AUDITOR, Found: ${userRole}`,
            );
        }

        // Role validation passed
        return true;
    }
}

/**
 * TODO for SAP BTP Production Deployment:
 * 
 * 1. Install SAP libraries:
 *    npm install @sap/xssec @sap/xsenv
 * 
 * 2. Configure XSUAA service in manifest.yml:
 *    services:
 *      - eco-audit-xsuaa
 * 
 * 3. Create xs-security.json:
 *    {
 *      "xsappname": "eco-compliance",
 *      "scopes": [
 *        { "name": "Auditor", "description": "Can perform audits" }
 *      ],
 *      "role-templates": [...]
 *    }
 * 
 * 4. Update this guard to use XSUAA:
 *    - Add @sap/xssec middleware in main.ts
 *    - Access req.authInfo (populated by middleware)
 *    - Use token.checkScope('Auditor')
 */
