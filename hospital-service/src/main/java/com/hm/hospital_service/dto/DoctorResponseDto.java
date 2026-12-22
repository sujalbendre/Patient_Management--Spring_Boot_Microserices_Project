package com.hm.hospital_service.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DoctorResponseDto {
    private UUID doctorId;
    private UUID branchId;
    private String branchName;
    private String name;
    private String specialization;
    private String email;
    private String phone;
    private Instant createdAt;
    private Instant updatedAt;
}
