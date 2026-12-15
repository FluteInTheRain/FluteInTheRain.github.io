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

## Candidates for Posts 5–14 (verify before writing each post)
- **Post 7–14:** HTTP/2 Rapid Reset (CVE-2023-44487), TLS certificate expiration outages (e.g., Let's Encrypt DST Root CA X3), GitHub/Cloudflare retry-storm postmortems.
