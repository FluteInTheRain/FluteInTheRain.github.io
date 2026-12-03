// Build-time address of the progress Worker (GitHub repo variable PUBLIC_PROGRESS_API). Empty means sync is switched off.
export const API_BASE: string = String(import.meta.env.PUBLIC_PROGRESS_API ?? '').replace(/\/+$/, '');
