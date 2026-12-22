package com.hm.hospital_service.mapper;

import com.hm.hospital_service.dto.NurseResponseDto;
import com.hm.hospital_service.entity.Nurse;
import org.springframework.stereotype.Component;

@Component
public class NurseMapper {
    public NurseResponseDto toDto(Nurse entity) {
        return new NurseResponseDto(entity.getNurseId(), entity.getBranch().getBranchId(),
                entity.getBranch().getBranchName(), entity.getName(),
                entity.getEmail(), entity.getPhone(), entity.getCreatedAt(), entity.getUpdatedAt());
    }
}
