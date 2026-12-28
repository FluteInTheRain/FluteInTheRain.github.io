import content from './content.json';
import contentVi from './content-vi.json';

export default content;
export { contentVi };
export type Content = typeof content;

export const ui = {
  resume: { en: 'Resume', vi: 'Hồ sơ (CV)' },
  educationSub: { en: 'Education', vi: 'Học vấn' },
  certificatesSub: { en: 'Certificates', vi: 'Chứng chỉ' },
  viewCredential: { en: 'View →', vi: 'Xem →' },
  scholarBtn: { en: 'View All On Google Scholar →', vi: 'Xem tất cả trên Google Scholar →' },
} as const;
