package com.clubedolivro.backend.config;

import com.clubedolivro.backend.repository.UsuarioRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;

@Configuration
public class ClubeSecurityConfig {

    @Bean
    UserDetailsService usuariosCadastrados(UsuarioRepository usuarios) {
        return email -> usuarios.findByEmailIgnoreCase(email)
                .map(usuario -> User.withUsername(usuario.getId().toString())
                        .password(usuario.getSenhaHash())
                        .roles("LEITOR")
                        .build())
                .orElseThrow(() -> new UsernameNotFoundException("Credenciais inválidas"));
    }

    @Bean
    SecurityFilterChain segurancaDosClubes(HttpSecurity http) throws Exception {
        var cadastro = PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/usuarios");
        return http
                .securityMatcher("/api/clubes", "/api/clubes/**", "/api/usuarios", "/api/usuarios/**")
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.ignoringRequestMatchers(cadastro))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.GET, "/api/clubes/csrf", "/api/clubes/conta",
                                "/api/clubes/participacoes").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/clubes/{id}").permitAll()
                        .requestMatchers(cadastro).permitAll()
                        .anyRequest().authenticated())
                .httpBasic(Customizer.withDefaults())
                .build();
    }
}
