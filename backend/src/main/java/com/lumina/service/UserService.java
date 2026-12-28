package com.lumina.service;

import com.lumina.dto.user.AddressRequest;
import com.lumina.dto.user.AddressResponse;
import com.lumina.dto.user.UserProfileResponse;
import com.lumina.entity.Address;
import com.lumina.entity.User;
import com.lumina.exception.ApiException;
import com.lumina.mapper.UserMapper;
import com.lumina.repository.AddressRepository;
import com.lumina.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final UserMapper userMapper;

    public UserProfileResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));
        return userMapper.toProfileResponse(user);
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, com.lumina.dto.user.UserUpdateRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));

        if (!user.getEmail().equals(request.getEmail()) && userRepository.existsByEmail(request.getEmail())) {
            throw new ApiException("Email already in use", 400);
        }

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());

        user = userRepository.save(user);
        return userMapper.toProfileResponse(user);
    }

    @Transactional
    public List<AddressResponse> getAddresses(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));
        return addressRepository.findByUser(user).stream()
            .map(userMapper::toAddressResponse)
            .toList();
    }

    @Transactional
    public AddressResponse addAddress(Long userId, AddressRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));

        if (request.getIsDefault() != null && request.getIsDefault()) {
            addressRepository.findByUser(user).forEach(addr -> {
                addr.setIsDefault(false);
                addressRepository.save(addr);
            });
        }

        Address address = Address.builder()
            .user(user)
            .type(request.getType())
            .firstName(request.getFirstName())
            .lastName(request.getLastName())
            .street(request.getStreet())
            .apartment(request.getApartment())
            .city(request.getCity())
            .state(request.getState())
            .postalCode(request.getPostalCode())
            .country(request.getCountry())
            .phone(request.getPhone())
            .isDefault(request.getIsDefault() != null && request.getIsDefault())
            .build();

        address = addressRepository.save(address);
        return userMapper.toAddressResponse(address);
    }

    @Transactional
    public AddressResponse updateAddress(Long userId, Long addressId, AddressRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));

        Address address = addressRepository.findById(addressId)
            .orElseThrow(() -> new ApiException("Address not found", 404));

        if (!address.getUser().getId().equals(userId)) {
            throw new ApiException("Address does not belong to this user", 403);
        }

        if (request.getIsDefault() != null && request.getIsDefault()) {
            addressRepository.findByUser(user).forEach(addr -> {
                if (!addr.getId().equals(addressId)) {
                    addr.setIsDefault(false);
                    addressRepository.save(addr);
                }
            });
        }

        address.setType(request.getType());
        address.setFirstName(request.getFirstName());
        address.setLastName(request.getLastName());
        address.setStreet(request.getStreet());
        address.setApartment(request.getApartment());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setPostalCode(request.getPostalCode());
        address.setCountry(request.getCountry());
        address.setPhone(request.getPhone());
        address.setIsDefault(request.getIsDefault() != null && request.getIsDefault());

        address = addressRepository.save(address);
        return userMapper.toAddressResponse(address);
    }

    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));

        Address address = addressRepository.findById(addressId)
            .orElseThrow(() -> new ApiException("Address not found", 404));

        if (!address.getUser().getId().equals(userId)) {
            throw new ApiException("Address does not belong to this user", 403);
        }

        addressRepository.delete(address);
    }

    public AddressResponse getDefaultAddress(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));
        return addressRepository.findByUserAndIsDefaultTrue(user).stream()
            .findFirst()
            .map(userMapper::toAddressResponse)
            .orElseThrow(() -> new ApiException("No default address found", 404));
    }
}
