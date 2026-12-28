/**
 * Makes React load its production build, which is lighter. It has to be the first
 * import of the program because React decides as soon as it is imported. For the same
 * reason the entry file cannot contain JSX, which imports React by itself.
 */
process.env.NODE_ENV ??= 'production';
