package main

import "golang.org/x/crypto/bcrypt"

// User is what login needs. The password is never stored, only its bcrypt hash.
type User struct {
	ID   string
	Name string
	Role string
	Hash []byte
}

// scopesFor turns a role into the scopes written into that user's token.
func scopesFor(role string) []string {
	switch role {
	case "admin", "detective":
		return []string{"cases:read", "cases:write"}
	default:
		return []string{"cases:read"}
	}
}

// newUsers keeps the demo's three users in memory; there is no database yet.
func newUsers() map[string]User {
	seed := []struct{ id, name, role, password string }{
		{"u-1", "wren", "detective", "wren-demo-pass"},
		{"u-2", "finch", "detective", "finch-demo-pass"},
		{"u-3", "ada", "admin", "ada-demo-pass"},
		{"u-4", "tam", "viewer", "tam-demo-pass"},
	}
	users := map[string]User{}
	for _, s := range seed {
		hash, err := bcrypt.GenerateFromPassword([]byte(s.password), bcrypt.DefaultCost)
		if err != nil {
			panic(err)
		}
		users[s.name] = User{ID: s.id, Name: s.name, Role: s.role, Hash: hash}
	}
	return users
}
