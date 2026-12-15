# Computer Networking Series — Real Case Notes

Verified primary write-ups and specifications for the 14-post `net-*` series. Cases marked *Unverified* must be checked against primary sources before being cited in their post.

## Verified for Post 1 (`net-what-the-network-is-for-a-programmer`)

- **Cloudflare ephemeral port exhaustion & 4-tuple limit (2022)**
  - **Title:** How to stop running out of ephemeral ports and start to love long-lived connections
  - **Author:** Marek Majkowski (Cloudflare)
  - **Date:** 2022-02-02
  - **URL:** `https://blog.cloudflare.com/how-to-stop-running-out-of-ephemeral-ports-and-start-to-love-long-lived-connections/` (verified HTTP/2 200)
  - **Fact used in Post 1:** Outgoing connections are identified by a 4-tuple `(source IP, source port, destination IP, destination port)` and Linux assigns client source ports from a bounded `ip_local_port_range` (~20,000–30,000 ports by default). Rapidly opening short-lived connections to a single destination IP and port exhausts that port pool, causing `Cannot assign requested address` errors.
- **Go `net` package documentation**
  - **Title:** `net` package — standard library documentation (`Dial`, `Listen`, `Conn`, `Listener`)
  - **Author:** The Go Authors
  - **URL:** `https://pkg.go.dev/net`
  - **Fact used in Post 1:** `net.Listen` binds a local address/port and returns a `Listener` whose `Accept` yields `net.Conn` (an `io.ReadWriteCloser` byte stream); `net.Dial` opens an outbound `net.Conn` to a `host:port` target.
- **RFC 1122 (Requirements for Internet Hosts — Communication Layers)**
  - **Title:** RFC 1122: Requirements for Internet Hosts — Communication Layers
  - **Author:** R. Braden (IETF)
  - **URL:** `https://www.rfc-editor.org/rfc/rfc1122`
  - **Fact used in Post 1:** Defines the four-layer TCP/IP Internet model (Link, Internet, Transport, Application) that engineers actually debug against.

## Verified for Post 2 (`net-ip-subnets-nat`)

- **Cloudflare Path MTU Discovery & ECMP black-hole (2015)**
  - **Title:** Path MTU discovery in practice
  - **Author:** Marek Majkowski (Cloudflare)
  - **Date:** 2015-02-12
  - **URL:** `https://blog.cloudflare.com/path-mtu-discovery-in-practice/` (verified HTTP 200)
  - **Fact used in Post 2:** Routers drop oversized packets with the Don't Fragment (DF) bit set and send back an ICMP "Fragmentation Needed" message; if firewalls or anycast/ECMP routing misroute or drop that ICMP packet, the sender hits a PMTUD black hole and connections stall silently.
- **RFC 1918 (Address Allocation for Private Internets)**
  - **Title:** RFC 1918: Address Allocation for Private Internets
  - **Author:** Y. Rekhter et al. (IETF)
  - **URL:** `https://www.rfc-editor.org/rfc/rfc1918` (verified HTTP 200)
  - **Fact used in Post 2:** Reserves `10.0.0.0/8`, `172.16.0.0/12`, and `192.168.0.0/16` for private networks, which cannot be routed on the public Internet without NAT.

## Verified for Post 3 (`net-dns`)

- **Dyn DNS DDoS outage (October 21, 2016)**
  - **Summary:** Three waves starting at ~11:10 UTC targeted Dyn's authoritative DNS infrastructure on port 53 using the Mirai botnet (tens of millions of IoT IPs, 40–50x normal packet rates in individual datacenters), compounded by recursive resolver retry storms when names failed to resolve—disrupting Twitter, Netflix, Spotify, Reddit, GitHub, and Airbnb across North America and Europe. (For Facebook Oct 2021 BGP/DNS outage, link to `/blog/backend-http-request-lifecycle/` instead of retelling.)
- **RFC 1035 (Domain Names — Implementation and Specification)**
  - **Title:** RFC 1035: Domain Names — Implementation and Specification
  - **Author:** P. Mockapetris (IETF)
  - **URL:** `https://www.rfc-editor.org/rfc/rfc1035` (verified HTTP 200)
  - **Fact used in Post 3:** Defines DNS over UDP port 53 (with 512-byte classic UDP message limit triggering TCP fallback when truncated) and TTL caching.
- **Real local `dig` measurement (2026-12-15):**
  - `example.com. 101 IN A 172.66.147.243` / `104.20.23.154` (44 msec, 72 bytes) and `example.com. 29 IN AAAA 2606:4700:10::6814:179a` / `2606:4700:10::ac42:93f3` (132 msec, 96 bytes).

## Verified for Post 4 (`net-udp-and-tcp-connections`)

- **RFC 9293 (Transmission Control Protocol — TCP)**
  - **Title:** RFC 9293: Transmission Control Protocol (TCP)
  - **Author:** W. Eddy (IETF)
  - **URL:** `https://www.rfc-editor.org/rfc/rfc9293` (verified HTTP 200)
  - **Fact used in Post 4:** Consolidates the TCP 3-way handshake (`SYN`, `SYN-ACK`, `ACK`), connection state machine (`LISTEN`, `SYN-SENT`, `SYN-RECEIVED`, `ESTABLISHED`, `FIN-WAIT-1`, `FIN-WAIT-2`, `CLOSE-WAIT`, `TIME-WAIT`), and 4-way connection termination.

## Verified for Post 5 (`net-tcp-reliability`)

- **RFC 5681 (TCP Congestion Control)**
  - **Title:** RFC 5681: TCP Congestion Control
  - **Author:** M. Allman, V. Paxson, E. Blanton (IETF)
  - **URL:** `https://www.rfc-editor.org/rfc/rfc5681` (verified HTTP 200)
  - **Fact used in Post 5:** Defines `cwnd` (congestion window), slow start (exponential growth per RTT), congestion avoidance (AIMD linear increase), fast retransmit (3 duplicate ACKs), and fast recovery.
- **RFC 896 (Congestion Control in IP/TCP Internetworks — Nagle's algorithm)**
  - **Title:** RFC 896: Congestion Control in IP/TCP Internetworks
  - **Author:** J. Nagle (IETF)
  - **URL:** `https://www.rfc-editor.org/rfc/rfc896` (verified HTTP 200)
  - **Fact used in Post 5:** Explains Nagle's algorithm (buffering small writes while unacknowledged data is in flight) and why combining it with delayed ACK causes ~40–200 ms stalls on request/response writes (`TCP_NODELAY` disables it).

## Verified for Post 6 (`net-tcp-in-production`)

- **Cloudflare SYN packet handling & queues (2018)**
  - **Title:** SYN packet handling in the wild
  - **Author:** Marek Majkowski (Cloudflare)
  - **URL:** `https://blog.cloudflare.com/syn-packet-handling-in-the-wild/` (verified HTTP 200)
  - **Fact used in Post 6:** Explains the two kernel queues on Linux (`SYN` queue for half-open connections and `accept` queue capped by `listen()` backlog / `somaxconn`), and how full accept queues drop or stall incoming connections.
- **Cloudflare ephemeral ports & long-lived connections (2022)**
  - **URL:** `https://blog.cloudflare.com/how-to-stop-running-out-of-ephemeral-ports-and-start-to-love-long-lived-connections/` (verified HTTP 200)
  - **Fact used in Post 6:** `TIME_WAIT` locks 4-tuples for 2×MSL (~60s–120s), so short-lived outbound connections exhaust `ip_local_port_range` unless pooled.

## Verified for Post 7 (`net-http-1-1`)

- **RFC 9110 (HTTP Semantics) & RFC 9112 (HTTP/1.1)**
  - **URLs:** `https://www.rfc-editor.org/rfc/rfc9110` and `https://www.rfc-editor.org/rfc/rfc9112` (both verified HTTP 200)
  - **Fact used in Post 7:** Defines HTTP/1.1 message syntax, persistent connections by default, chunked transfer encoding, caching (`Cache-Control`, `ETag`, `304 Not Modified`), and method semantics.
- **MDN Web Docs — CORS**
  - **URL:** `https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS` (verified HTTP 200)
  - **Fact used in Post 7:** Explains Same-Origin Policy, `Access-Control-Allow-Origin`, and `OPTIONS` preflight requests for non-simple requests (e.g., `Content-Type: application/json` or custom headers).

## Verified for Post 8 (`net-tls-and-https`)

- **Let's Encrypt DST Root CA X3 expiration (September 30, 2021)**
  - **Title:** DST Root CA X3 Expiration (September 2021)
  - **Author:** Let's Encrypt (Jacob Hoffman-Andrews et al.)
  - **URL:** `https://letsencrypt.org/docs/dst-root-ca-x3-expiration-september-2021/` (verified HTTP 200)
  - **Fact used in Post 8:** The cross-sign from DST Root CA X3 expired on 2021-09-30 14:01:15 GMT; clients that only trusted that root (Android < 7.1.1 without updates, OpenSSL 1.0.x with its chain-verification quirk) started failing on otherwise-valid certificates, while an extended cross-sign kept old Android working past the root's own expiry. Trust = a chain from the leaf to a root inside the client's own store; when that root expires, valid certificates become unverifiable. (Also usable: OpenSSL 1.0.2 always preferred the expired untrusted path — `https://openssl.org/blog/blog/2021/09/13/LetsEncryptRootCertExpire/`, verified HTTP 200.)
- **RFC 8446 (The Transport Layer Security (TLS) Protocol Version 1.3)** — `https://www.rfc-editor.org/rfc/rfc8446` (verified, 301 → info page, HTTP 200). One-RTT handshake, 0-RTT early data.
- **RFC 6066 (TLS Extensions: Extension Definitions)** — `https://www.rfc-editor.org/rfc/rfc6066` (verified HTTP 200). SNI in the ClientHello.
- **Real local measurements (2026-12-15):**
  - `openssl s_client -connect example.com:443 -servername example.com` → chain of 4: leaf `CN=example.com` ← `Cloudflare TLS Issuing ECC CA 3` ← `SSL.com TLS Transit ECC CA R2` ← `SSL.com TLS ECC Root CA 2022` cross-signed by `AAA Certificate Services` (Comodo); negotiated `New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384`, `Verification: OK`.
  - `curl -w` on `https://example.com/`: `dns=0.0028s connect=0.0588s tls=0.1487s ttfb=0.3019s` — the TLS exchange added ~90 ms after the TCP connect (about one extra round trip).

## Verified for Post 9 (`net-http-2-http-3-quic`)

- **HTTP/2 Rapid Reset (CVE-2023-44487, disclosed 2023-10-10)**
  - **Title:** HTTP/2 Rapid Reset: deconstructing the record-breaking attack
  - **Author:** Lucas Pardue, Julien Desgats (Cloudflare)
  - **URL:** `https://blog.cloudflare.com/technical-breakdown-http2-rapid-reset-ddos-attack/` (verified HTTP 200)
  - **Facts used in Post 9:** A ~20,000-machine botnet peaked just above **201 million requests per second** (~3× the previous record) by sending `HEADERS` then immediately `RST_STREAM` on each stream: a canceled stream no longer counts toward `SETTINGS_MAX_CONCURRENT_STREAMS`, so one connection churns requests unbounded — the concurrency limit alone cannot stop it. Default concurrency is effectively unlimited (spec recommends ≥ 100; clients don't wait for SETTINGS and assume 100). Impacts: Cloudflare's TLS-decryption proxy saturated the pipe to its business-logic proxy → bare `502 Bad Gateway` (~1% of requests impacted in the first wave, brief peaks ~12% on Aug 29); HTTP/1.x was immune (no multiplexing), HTTP/3 likely vulnerable too. Mitigation: count client-sent `RST_STREAM` frames per connection and close abusive ones (GOAWAY).
- **RFC 9113 (HTTP/2), RFC 9114 (HTTP/3), RFC 9000 (QUIC)** — `https://www.rfc-editor.org/rfc/rfc9113`, `.../rfc9114`, `.../rfc9000` (all verified, 301 → info page, HTTP 200).
- **Real local measurements (2026-12-15):**
  - `curl -w` on `https://example.com/` reports `http_version=2`.
  - `curl -sI https://www.cloudflare.com/` → `HTTP/2 103` Early Hints then `HTTP/2 200`, plus `alt-svc: h3=":443"; ma=86400` advertising HTTP/3 on the same origin.

## Verified for Post 10 (`net-proxies-and-load-balancers`)

- **Cloudflare regex/WAF global outage (July 2, 2019)**
  - **Title:** Details of the Cloudflare outage on July 2, 2019
  - **Author:** John Graham-Cumming (Cloudflare CTO)
  - **URL:** `https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/` (verified HTTP 200)
  - **Facts used in Post 10:** One WAF managed-rule regex (core `.*.*=.*`, catastrophic backtracking: 20 `x`'s → 555 steps, a failing non-match → 4,067 steps) deployed globally in seconds (Quicksilver config distribution p99 = 2.29 s) exhausted CPU on every HTTP/HTTPS core worldwide: **27-minute global outage** of proxying, CDN and WAF; visitors saw **502** from frontline web servers that could still answer but couldn't reach the WAF/worker processes; a `global terminate` of the WAF at 14:07 UTC, traffic normal by 14:09. Lesson: everything placed in front of the origin is on the critical path, and emergency tooling must not depend on the system it rescues (Cloudflare's own dashboard and API sat behind the same edge, so engineers couldn't get in).
- **Rapid Reset proxy-chain 502s (2023, links to Post 9):** the 502s came from the TLS-termination proxy failing to reach its upstream business-logic proxy when request throughput exceeded pipe capacity — L7 proxy chain behavior under load.
- **Real local measurements (2026-12-15):**
  - `curl -sI https://www.cloudflare.com/` → `server: cloudflare`, `cf-ray: a6a397f8bf40db41-**SIN**`; seconds later `curl -sI https://blog.cloudflare.com/` → `cf-ray: a6a397f9fe3f84f1-**HKG**` — two different anycast PoPs (Singapore, Hong Kong) answered from the same machine.
  - `dig +short www.cloudflare.com A` → `104.16.123.96`, `104.16.124.96`.
  - `curl -sI https://blog.cloudflare.com/` → `cf-cache-status: UPDATING`, `age: 303` on the edge cache.

## Candidates for Posts 11–14 (verify before writing each post)
- **Post 11–14:** GitHub/Cloudflare retry-storm postmortems; AWS us-east-1 DNS outage (October 2025); 2012 Linux leap-second incidents; the October 2021 Facebook outage (link to `/blog/backend-http-request-lifecycle/` instead of retelling).
