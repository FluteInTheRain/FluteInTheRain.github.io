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
  writingEyebrow: { en: 'Writing', vi: 'Bài viết' },
  seriesHeading: { en: 'Series on the blog', vi: 'Các series trên blog' },
  seriesSub: {
    en: 'Long-form series with diagrams, demos and review questions.',
    vi: 'Các chuỗi bài dài có sơ đồ, demo và câu hỏi ôn tập.',
  },
  allSeries: { en: 'Open the blog →', vi: 'Mở blog →' },
  seriesData: {
    title: { en: 'Data systems', vi: 'Hệ thống dữ liệu' },
    desc: { en: 'Storage, replication, consistency and stream processing.', vi: 'Lưu trữ, sao chép, tính nhất quán và xử lý luồng.' },
  },
  seriesGo: {
    title: { en: 'Go', vi: 'Go' },
    desc: { en: 'Concurrency, the runtime, memory and profiling.', vi: 'Concurrency, runtime, bộ nhớ và profiling.' },
  },
  seriesFrontend: {
    title: { en: 'Frontend', vi: 'Frontend' },
    desc: { en: 'The Web, HTML, CSS and JavaScript, then React.', vi: 'Web, HTML, CSS và JavaScript, rồi tới React.' },
  },
} as const;
