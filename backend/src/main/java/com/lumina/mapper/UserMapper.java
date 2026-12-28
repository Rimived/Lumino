package com.lumina.mapper;

import com.lumina.dto.auth.AuthResponse;
import com.lumina.dto.user.AddressResponse;
import com.lumina.dto.user.UserProfileResponse;
import com.lumina.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface UserMapper {

    UserMapper INSTANCE = Mappers.getMapper(UserMapper.class);

    @Mapping(target = "fullName", expression = "java(user.getFirstName() + \" \" + user.getLastName())")
    UserProfileResponse toProfileResponse(User user);

    default AuthResponse toAuthResponse(User user, String accessToken, String refreshToken) {
        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .userId(user.getId())
            .email(user.getEmail())
            .fullName(user.getFirstName() + " " + user.getLastName())
            .roles(user.getRoles().stream()
                .map(r -> r.getName().name())
                .toList())
            .build();
    }

    default AddressResponse toAddressResponse(com.lumina.entity.Address address) {
        return AddressResponse.fromEntity(address);
    }
}
