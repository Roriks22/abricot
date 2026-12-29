export type ProjectRole = "ADMIN" | "CONTRIBUTOR";

export interface ProjectUser {
  id: string;
  email: string;
  name: string | null;
}

export interface ProjectMember {
  id: string;
  role: ProjectRole;
  joinedAt: string;
  userId: string;
  projectId: string;
  user: ProjectUser;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  owner: ProjectUser;
  members: ProjectMember[];
  userRole: ProjectRole;
  completedTaskCount?: number;
  _count: {
    tasks: number;
  };
}

export interface ProjectListResponse {
  success: boolean;
  message: string;
  data: {
    projects: Project[];
  };
}

export interface ProjectDetailsResponse {
  success: boolean;
  message: string;
  data: {
    project: Project;
  };
}

export interface ProjectMemberResponse {
  success: boolean;
  message: string;
  data: {
    member: ProjectMember;
  };
}
