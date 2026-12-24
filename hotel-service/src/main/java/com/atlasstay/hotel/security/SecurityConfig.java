package com.atlasstay.hotel.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health", "/actuator/info",
                                "/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                        .requestMatchers("/api/hotels/my-hotels", "/api/hotels/stats/me",
                                "/api/hotels/batch/**", "/api/offers/my-offers")
                            .hasAnyRole("HOTELIER", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/hotels/**", "/api/offers/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/offers/*/view").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/hotels/*/rooms/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/hotels/**", "/api/offers/**")
                            .hasAnyRole("HOTELIER", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/hotels/**", "/api/offers/**")
                            .hasAnyRole("HOTELIER", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/hotels/**", "/api/offers/**")
                            .hasAnyRole("HOTELIER", "ADMIN")
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
