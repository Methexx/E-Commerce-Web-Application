package com.methum.shopco.repository;

import com.methum.shopco.entity.PromoCode;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PromoCodeRepository extends JpaRepository<PromoCode, Long> {

    Optional<PromoCode> findByCodeIgnoreCaseAndActiveTrue(String code);
}
