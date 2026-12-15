package main

import (
	"crypto/sha256"
	"encoding/base64"
	"fmt"
	"strings"
	"time"

	"golang.org/x/crypto/argon2"
	"golang.org/x/crypto/bcrypt"
)

// hashTimings prints what one password guess costs with a fast hash and with two password hashes.
func hashTimings() {
	password := []byte("correct horse battery staple")

	const rounds = 1_000_000
	start := time.Now()
	for i := 0; i < rounds; i++ {
		sha256.Sum256(password)
	}
	fmt.Printf("sha256             %9.2f microseconds per guess\n", float64(time.Since(start).Nanoseconds())/rounds/1000)

	for _, cost := range []int{10, 12} {
		start = time.Now()
		hash, _ := bcrypt.GenerateFromPassword(password, cost)
		fmt.Printf("bcrypt cost %-2d    %10.1f ms per guess\n", cost, float64(time.Since(start).Microseconds())/1000)
		if cost == 10 {
			fmt.Printf("  stored: %s\n", hash)
		}
	}

	salt := []byte("0123456789abcdef")
	start = time.Now()
	argon2.IDKey(password, salt, 2, 19*1024, 1, 32)
	fmt.Printf("argon2id 19MiB t=2 %9.1f ms per guess\n", float64(time.Since(start).Microseconds())/1000)
}

func b64(s string) string { return base64.RawURLEncoding.EncodeToString([]byte(s)) }

// forge prints two bad tokens built from a real one: a payload edited after signing, and one claiming alg none.
func forge(token string) {
	parts := strings.Split(token, ".")
	payload, _ := base64.RawURLEncoding.DecodeString(parts[1])
	edited := strings.Replace(string(payload), `"viewer"`, `"admin"`, 1)
	fmt.Println("edited: " + parts[0] + "." + b64(edited) + "." + parts[2])
	fmt.Println("none:   " + b64(`{"alg":"none","typ":"JWT"}`) + "." + b64(edited) + ".")
}

// decode shows that anyone holding a token can read it: no key is needed.
func decode(token string) {
	for _, part := range strings.Split(token, ".")[:2] {
		raw, _ := base64.RawURLEncoding.DecodeString(part)
		fmt.Println(string(raw))
	}
}
