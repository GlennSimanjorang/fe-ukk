export interface Role {
  id: string;
  name: string;
  description: string;
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  is_active: boolean;
  role: Role;
  created_at: string;
  updated_at: string;
}

export interface UserListResponse {
  success: boolean;
  meta: {
    code: string;
    message: string;
  };
  data: User[];
  pagination: {
    meta: {
      current_page: number;
      per_page: number;
      total: number;
      last_page?: number;
    };
  };
}

export interface RoleListResponse {
  success: boolean;
  meta: {
    code: string;
    message: string;
  };
  data: Role[];
}

export interface UserCreatePayload {
  name: string;
  email: string;
  password: string;
  role_id: string;
}

export interface UserUpdatePayload {
  name: string;
  email: string;
  role_id: string;
  is_active?: boolean;
}

export interface UserResponse {
  success: boolean;
  meta: {
    code: string;
    message: string;
  };
  data: User;
}
