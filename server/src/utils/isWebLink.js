// For optional image links in the models: empty, or an http or https address.
export const isWebLink = (value) => {
  if (!value) return true;
  return URL.canParse(value) && ['http:', 'https:'].includes(new URL(value).protocol);
};
