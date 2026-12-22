package com.hm.hospital_service.mapper;

import com.hm.hospital_service.dto.DoctorResponseDto;
import com.hm.hospital_service.entity.Doctor;
import org.springframework.stereotype.Component;

@Component
public class DoctorMapper {
    public DoctorResponseDto toDto(Doctor entity) {
        return new DoctorResponseDto(entity.getDoctorId(), entity.getBranch().getBranchId(),
                entity.getBranch().getBranchName(), entity.getName(),
                entity.getSpecialization(), entity.getEmail(), entity.getPhone(), entity.getCreatedAt(), entity.getUpdatedAt());
    }
}
