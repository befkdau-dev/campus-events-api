import { Role } from '../enums/roles.enum.js';

export interface AuthenticatedUser {
  id: number;
  email: string;
  roles: Role[];
}
