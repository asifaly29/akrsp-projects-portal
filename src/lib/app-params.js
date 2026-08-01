const isNode = typeof window === 'undefined';

const getAppParams = () => {
  if (isNode) {
    return {
      appId: 'local-dev',
      token: null,
      fromUrl: '/',
      functionsVersion: 'local',
      appBaseUrl: '/',
    };
  }

  return {
    appId: import.meta.env.VITE_APP_ID || 'local-dev',
    token: null,
    fromUrl: window.location.href,
    functionsVersion: import.meta.env.VITE_FUNCTIONS_VERSION || 'local',
    appBaseUrl: import.meta.env.VITE_APP_BASE_URL || window.location.origin,
  };
};

export const appParams = {
  ...getAppParams(),
};
