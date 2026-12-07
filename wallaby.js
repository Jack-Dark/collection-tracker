export default function () {
  return {
    autoDetect: true,
    workers: {
      initial: 1,
      regular: 1,
    },
    files: [
      'src/**/*.{ts,tsx,css}',
      '!src/**/*.test.{ts,tsx}',
      '!src/**/*.stories.{ts,tsx}',
    ],
    tests: ['src/**/*.test.{ts,tsx}'],
    env: {
      params: {
        env: 'CHOKIDAR_USEPOLLING=1',
      },
    },
  };
}
