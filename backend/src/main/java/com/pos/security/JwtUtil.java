package com.pos.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.security.Key;
import java.util.Date;
import java.nio.charset.StandardCharsets;
import org.springframework.stereotype.Component;

@Component
public class JwtUtil {

	// Replace this with a secure value loaded from configuration (min 256 bits)
	private static final String SECRET = "change_this_to_a_secure_long_secret_key_with_min_256_bits_length";
	private final Key key = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
	private final long EXPIRATION_MS = 1000L * 60 * 60 * 10;

	public String generateToken(String username) {
		return Jwts.builder()
			.setSubject(username)
			.setIssuedAt(new Date(System.currentTimeMillis()))
			.setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_MS))
			.signWith(key)
			.compact();
	}

	public Claims extractAllClaims(String token) throws JwtException {
		// build() before parseClaimsJws(...) — parseClaimsJws is on JwtParser, not on JwtParserBuilder
		return Jwts.parserBuilder()
			.setSigningKey(key)
			.build()
			.parseClaimsJws(token)
			.getBody();
	}

	public String extractUsername(String token) {
		return extractAllClaims(token).getSubject();
	}

	public boolean isTokenValid(String token) {
		try {
			extractAllClaims(token);
			return true;
		} catch (JwtException | IllegalArgumentException ex) {
			return false;
		}
	}
}