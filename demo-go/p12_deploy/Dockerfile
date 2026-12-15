# Build stage: has the Go toolchain and the source. It is thrown away.
FROM golang:1.27.1-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY p12_deploy/main.go ./p12_deploy/main.go
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/deploy-demo ./p12_deploy

# Final stage: the binary and nothing else, running as a user that is not root.
FROM alpine:3.22
RUN adduser -D -u 10001 app
USER 10001
COPY --from=build /out/deploy-demo /deploy-demo
EXPOSE 4334
ENTRYPOINT ["/deploy-demo"]
