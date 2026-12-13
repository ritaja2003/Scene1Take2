import { ApiError } from '../utils/ApiError.js';

/** Validates req[source] against a zod schema and replaces it with the parsed (sanitised) value. */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || '_';
      if (!fields[key]) fields[key] = issue.message;
    }
    throw ApiError.badRequest('Please check the highlighted fields.', fields);
  }
  if (source === 'query') req.validatedQuery = result.data;
  else req[source] = result.data;
  next();
};

/** For schemas that depend on the request (e.g. the signed-in user's profession). */
export const validateWith = (factory, source = 'body') => (req, res, next) => validate(factory(req), source)(req, res, next);
