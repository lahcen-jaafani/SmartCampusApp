package org.sid.school_managementback.controler;

import org.sid.school_managementback.Repository.StudentRepository;
import org.sid.school_managementback.Repository.UserRepository;
import org.sid.school_managementback.entity.RoleName;
import org.sid.school_managementback.entity.Student;
import org.sid.school_managementback.entity.User;
import org.sid.school_managementback.security.JwtUtil;
import org.sid.school_managementback.security.LoginRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final JwtUtil jwtUtil;

    public AuthController(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            StudentRepository studentRepository,
            JwtUtil jwtUtil
    ) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String jwt = jwtUtil.generateToken(userDetails);

        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("id", user.getId());
        userInfo.put("firstName", user.getFirstName());
        userInfo.put("lastName", user.getLastName());
        userInfo.put("email", user.getEmail());
        userInfo.put("role", user.getRole());

        if (user.getRole() == RoleName.STUDENT) {
            Student student = studentRepository.findById(user.getId())
                    .orElseThrow(() -> new RuntimeException("Student data not found"));
            userInfo.put("cne", student.getCne());
            userInfo.put("semester", student.getSemester());
            userInfo.put("NiveauScolaire", student.getNiveauScolaire());
            userInfo.put("notes", student.getNotes());
            if (student.getMajor() != null) {
                userInfo.put("majorId", student.getMajor().getId());
                userInfo.put("majorName", student.getMajor().getNAME());
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("token", jwt);
        response.put("user", userInfo);
        return ResponseEntity.ok(response);
    }
}
