# Multi-stage Dockerfile for Render Linux container deployment
FROM golang:1.26-alpine AS builder

WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download

COPY cmd ./cmd
COPY internal ./internal
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags="-s -w" -o /out/condotel-api ./cmd/server

FROM alpine:3.21

RUN apk add --no-cache ca-certificates tzdata \
    && addgroup -S appgroup \
    && adduser -S appuser -G appgroup

WORKDIR /app
COPY --from=builder /out/condotel-api /app/condotel-api

USER appuser

ENV HOST=0.0.0.0
ENV PORT=10000
EXPOSE 10000

CMD ["./condotel-api"]
