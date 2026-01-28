/**
 * Domain Entity: Project
 * Represents an R&D project subject to ESG compliance validation
 */
export enum ProjectStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
}

export interface ProjectMetadata {
  co2?: number;
  water_usage?: number;
  renewable_energy_percentage?: number;
  waste_reduction?: number;
  social_impact_score?: number;
  governance_score?: number;
  [key: string]: any; // Allow dynamic fields for flexible rule evaluation
}

export class Project {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly metadata: ProjectMetadata,
    public status: ProjectStatus,
    public readonly createdAt: Date = new Date(),
    public updatedAt: Date = new Date(),
  ) {}

  /**
   * Factory method to create a new project
   */
  static create(
    id: string,
    name: string,
    metadata: ProjectMetadata,
  ): Project {
    return new Project(
      id,
      name,
      metadata,
      ProjectStatus.DRAFT,
    );
  }

  /**
   * Update project status (Domain behavior)
   */
  updateStatus(newStatus: ProjectStatus): void {
    this.status = newStatus;
    this.updatedAt = new Date();
  }

  /**
   * Retrieve a specific metadata field
   */
  getMetadataField(field: string): any {
    return this.metadata[field];
  }

  /**
   * Validate that required fields exist
   */
  isValid(): boolean {
    return !!(this.id && this.name);
  }
}
