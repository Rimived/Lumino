package com.lumina.dto.shipping;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShippingMethodDto {
    private String id;
    private String name;
    private String description;
    private Double cost;
    private String estimatedDays;
    private Boolean isActive;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TrackingInfoDto {
    private Integer orderId;
    private String orderNumber;
    private String status;
    private String carrier;
    private String trackingNumber;
    private String estimatedDelivery;
    private List<TrackingEventDto> events;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TrackingEventDto {
    private String status;
    private String date;
    private String location;
    private String description;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PincodeCheckDto {
    private String pincode;
    private Boolean available;
    private String estimatedDays;
    private Double shippingCost;
}
