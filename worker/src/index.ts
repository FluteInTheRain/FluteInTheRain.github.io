import { handleProgress, type Env } from './progress-api.ts';

export default { fetch: (req: Request, env: Env) => handleProgress(req, env) };
