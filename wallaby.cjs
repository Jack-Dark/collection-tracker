module.exports = function () {
  return {
    autoDetect: ['vitest'],
    testFramework: {
      configFile: './vite.config.ts',
    },
    // env: {
    //   type: 'node',
    //   params: {
    //     runner: '--no-experimental-detect-module',
    //   },
    // },
  };
};
