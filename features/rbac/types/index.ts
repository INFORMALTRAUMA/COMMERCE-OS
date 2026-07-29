export type TeamMemberView = {
  membershipId: string;
  userId: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  imageUrl: string | null;
  role: string;
  roleLabel: string;
  joinedAt: string;
  permissionCount: number;
};

export type RoleBoardRow = {
  role: string;
  label: string;
  description: string;
  isStaff: boolean;
  permissions: string[];
  groups: {
    id: string;
    label: string;
    description: string;
    granted: string[];
    total: number;
  }[];
};

export type RbacBoardView = {
  storeName: string;
  actorRole: string;
  canManage: boolean;
  roles: RoleBoardRow[];
  permissionGroups: {
    id: string;
    label: string;
    description: string;
    permissions: string[];
  }[];
  members: TeamMemberView[];
  generatedAt: string;
};
