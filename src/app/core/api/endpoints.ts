export const ENDPOINTS = {
  auth: {
    verifyCompany: 'api/client/auth/verify-company',
    login: 'api/client/auth/login',
    logout: 'api/client/auth/logout',
    refresh: 'api/client/auth/refresh-token',
    forgotPassword: 'api/client/auth/forgot-password',
    changePassword: 'api/client/auth/change_password',
    verifyMfa: 'api/client/auth/verify-mfa',
    resendOtp: '/api/client/auth/resend-otp'
  },

  products: {
    create: 'api/products/create-product',
    list: 'api/products/product-list',
    update: (id: number) => `api/products/update-product/${id}`,
    delete: (id: number) => `api/products/delete-product/${id}`,
  },

  clients: {
    create: 'api/onboarding/onboard-client',
    list: 'api/onboarding/onboard-client-list',
    update: (id: number) => `api/onboarding/onboard-client/${id}`,
    delete: (id: number) => `api/onboarding/onboard-client/${id}`,
  },

  users: {
    create: 'api/client/user/create',
    list: 'api/client/user/user-list',
    getById: (id: number) => `api/client/user/get-user/${id}`,
    update: (id: number) => `api/client/user/update-user/${id}`,
    delete: (id: number) => `api/client/user/delete-user/${id}`,
  },

  clientProducts: {
    getByClient: (clientId: number) => `api/client/product/get-client-products/${clientId}`,
    getDetails: `api/client/product/get-product-details`,
    manageUserProductAccess: (clientId: number, userId: number) => `api/client/product/manage-user-product-access/${clientId}/${userId}`,
    authorize: `api/client/oauth/authorize`
  },

  userProducts: {
    getByUser: (userId: number) => `api/client/product/user-product-access/${userId}`,

  }
}; 

