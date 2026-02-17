export function startEditor(): string {
  return 'ui-editor bootstrap ready';
}

if (process.env.NODE_ENV !== 'test') {
  console.log(startEditor());
}
