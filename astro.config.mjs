import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://fluteintherain.github.io',
  base: '/',
  redirects: {
    '/blog/go-fundamentals-toolchain-modules-packages-types/': '/blog/go-first-program-modules-packages/',
    '/blog/go-fundamentals-composite-types-structs-methods-interfaces/': '/blog/go-structs-methods-interfaces/',
    '/blog/go-fundamentals-errors-concurrency-goroutines-channels-testing/': '/blog/go-goroutines-channels-select/',
    '/blog/go-variables-types-pointers-functions/': '/blog/go-first-program-modules-packages/',
    '/blog/go-memory-data-types-slices-maps-strings/': '/blog/go-slices-maps-strings/',
    '/blog/go-abstractions-interfaces-generics-errors/': '/blog/go-structs-methods-interfaces/',
    '/blog/go-concurrency-scheduler-channels-context-mutexes/': '/blog/go-runtime-scheduler-memory-gc/',
    '/blog/go-hardware-cpu-caches-virtual-memory-gc-allocator/': '/blog/go-runtime-scheduler-memory-gc/',
    '/blog/go-production-stdlib-cpu-cache-gc-kubernetes/': '/blog/go-http-service-net-http-json-middleware/',
    '/blog/go-observability-metrics-microbenchmarks-benchstat/': '/blog/go-benchmarking-and-profiling/',
    '/blog/go-profiling-pprof-flamegraphs-off-cpu-continuous/': '/blog/go-benchmarking-and-profiling/',
    '/blog/go-efficiency-workflow-raer-tfbo-hardware-memory/': '/blog/go-optimization-when-and-how/',
    '/blog/go-three-rs-optimization-patterns-streaming-pooling/': '/blog/go-optimization-when-and-how/',
  },
  integrations: [mdx(), react(), sitemap()],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark' },
      defaultColor: false,
      wrap: true,
    },
  },
});
