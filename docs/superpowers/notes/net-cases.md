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

## Candidates for Posts 2–14 (verify before writing each post)

- **Post 2 (IP, subnets, NAT, MTU):** Path MTU black-hole incidents (ICMP Fragmentation Needed blocked).
- **Post 3 (DNS):** AWS us-east-1 DNS outage (October 2025) — *unverified, check primary AWS post-event summary*; Facebook October 2021 outage — link to `/blog/backend-http-request-lifecycle/` instead of retelling.
- **Post 4–6 (UDP/TCP, reliability, production):** Cloudflare SYN flood / accept-queue blog; Linux `tcp_tw_reuse` / `TIME_WAIT` write-ups.
- **Post 7–14:** HTTP/2 Rapid Reset (CVE-2023-44487), TLS certificate expiration outages (e.g., Let's Encrypt DST Root CA X3), GitHub/Cloudflare retry-storm postmortems.
