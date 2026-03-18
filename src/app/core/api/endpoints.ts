export const ENDPOINTS = {
  auth: {
    verifyCompany: 'api/client/auth/verify-company',
    login: 'api/auth/login',
    logout: 'api/auth/logout',
    refresh: 'api/auth/refresh-token',
    forgotPassword: 'api/auth/forgot-password',
    changePassword: 'api/auth/change_password',
    verifyMfa: 'api/auth/verify-mfa',
    resendOtp: '/api/auth/resend-otp'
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
  }
};