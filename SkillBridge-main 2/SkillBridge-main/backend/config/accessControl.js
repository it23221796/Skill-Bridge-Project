export const ROLES = {
  USER: 'user',
  ADMIN: 'admin'
};

export const PERMISSIONS = {
  VIEW_LEARNER_DASHBOARD: 'view_learner_dashboard',
  UPDATE_OWN_PROFILE: 'update_own_profile',
  DELETE_OWN_PROFILE: 'delete_own_profile',
  VIEW_ADMIN_DASHBOARD: 'view_admin_dashboard',
  MANAGE_USERS: 'manage_users',
  CREATE_COURSE: 'create_course',
  EDIT_COURSE: 'edit_course',
  DELETE_COURSE: 'delete_course',
  VIEW_REPORTS: 'view_reports'
};

export const getPermissionsForRole = (role) => {
  if (role === ROLES.ADMIN) {
    return [
      PERMISSIONS.VIEW_ADMIN_DASHBOARD,
      PERMISSIONS.MANAGE_USERS,
      PERMISSIONS.CREATE_COURSE,
      PERMISSIONS.EDIT_COURSE,
      PERMISSIONS.DELETE_COURSE,
      PERMISSIONS.VIEW_REPORTS,
      PERMISSIONS.UPDATE_OWN_PROFILE,
      PERMISSIONS.DELETE_OWN_PROFILE
    ];
  }

  return [
    PERMISSIONS.VIEW_LEARNER_DASHBOARD,
    PERMISSIONS.UPDATE_OWN_PROFILE,
    PERMISSIONS.DELETE_OWN_PROFILE
  ];
};
