package com.erp;

import com.erp.dto.AuthDto;
import com.erp.model.User;
import com.erp.repository.UserRepository;
import com.erp.security.JwtUtil;
import com.erp.security.UserDetailsServiceImpl;
import com.erp.service.AuthService;

import org.junit.jupiter.api.*;
import org.mockito.*;
import org.springframework.security.authentication.*;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class AuthServiceTest {

    @InjectMocks private AuthService authService;
    @Mock private AuthenticationManager authManager;
    @Mock private UserDetailsServiceImpl userDetailsService;
    @Mock private JwtUtil jwtUtil;
    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() { MockitoAnnotations.openMocks(this); }

    @Test
    void login_success() {
        AuthDto.LoginRequest req = new AuthDto.LoginRequest();
        req.setUsername("admin"); req.setPassword("admin123");

        User user = User.builder().id(1L).username("admin")
                .fullName("Administrator").email("admin@erp.com")
                .role(User.Role.ADMIN).password("encoded").build();

        UserDetails userDetails = new org.springframework.security.core.userdetails.User(
                "admin", "encoded", List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));

        when(authManager.authenticate(any())).thenReturn(null);
        when(userDetailsService.loadUserByUsername("admin")).thenReturn(userDetails);
        when(jwtUtil.generateToken(userDetails)).thenReturn("mock.jwt.token");
        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(user));

        AuthDto.AuthResponse response = authService.login(req);

        assertNotNull(response);
        assertEquals("mock.jwt.token", response.getToken());
        assertEquals("admin", response.getUsername());
        assertEquals("ADMIN", response.getRole());
    }

    @Test
    void login_badCredentials_throws() {
        AuthDto.LoginRequest req = new AuthDto.LoginRequest();
        req.setUsername("admin"); req.setPassword("wrong");
        when(authManager.authenticate(any())).thenThrow(new BadCredentialsException("Bad credentials"));
        assertThrows(BadCredentialsException.class, () -> authService.login(req));
    }

    @Test
    void register_success() {
        AuthDto.RegisterRequest req = new AuthDto.RegisterRequest();
        req.setUsername("newuser"); req.setPassword("pass123");
        req.setFullName("New User"); req.setEmail("new@erp.com");
        req.setRole(User.Role.SALES_EXECUTIVE);

        when(userRepository.existsByUsername("newuser")).thenReturn(false);
        when(userRepository.existsByEmail("new@erp.com")).thenReturn(false);
        when(passwordEncoder.encode("pass123")).thenReturn("encodedpass");

        User savedUser = User.builder().id(2L).username("newuser").fullName("New User")
                .email("new@erp.com").role(User.Role.SALES_EXECUTIVE).build();
        when(userRepository.save(any())).thenReturn(savedUser);

        User result = authService.register(req);
        assertNotNull(result);
        assertEquals("newuser", result.getUsername());
    }

    @Test
    void register_duplicateUsername_throws() {
        AuthDto.RegisterRequest req = new AuthDto.RegisterRequest();
        req.setUsername("admin"); req.setPassword("pass");
        req.setFullName("Test"); req.setEmail("test@erp.com");
        req.setRole(User.Role.ADMIN);
        when(userRepository.existsByUsername("admin")).thenReturn(true);
        assertThrows(RuntimeException.class, () -> authService.register(req));
    }

    @Test
    void register_duplicateEmail_throws() {
        AuthDto.RegisterRequest req = new AuthDto.RegisterRequest();
        req.setUsername("newuser"); req.setPassword("pass");
        req.setFullName("Test"); req.setEmail("admin@erp.com");
        req.setRole(User.Role.ADMIN);
        when(userRepository.existsByUsername("newuser")).thenReturn(false);
        when(userRepository.existsByEmail("admin@erp.com")).thenReturn(true);
        assertThrows(RuntimeException.class, () -> authService.register(req));
    }
}
