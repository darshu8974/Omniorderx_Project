package com.example.omniorderx.service;

import com.example.omniorderx.dto.AuthRequest;
import com.example.omniorderx.dto.AuthResponse;
import com.example.omniorderx.dto.RegisterRequest;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(AuthRequest request);
}
