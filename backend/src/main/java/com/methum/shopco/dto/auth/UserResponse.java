package com.methum.shopco.dto.auth;

import com.methum.shopco.entity.User;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserResponse {

    private final String id;
    private final String name;
    private final String email;
    /** "password" or "google", the values the frontend already uses. */
    private final String provider;

    public static UserResponse from(User user) {
        boolean googleOnly = user.getGoogleSub() != null && user.getPasswordHash() == null;
        return UserResponse.builder()
                .id(String.valueOf(user.getId()))
                .name(user.getName())
                .email(user.getEmail())
                .provider(googleOnly ? "google" : "password")
                .build();
    }
}
